import { IncidentRepository, IncidentFilters } from '../../domain/repositories/incident.repository';
import { AuditLogRepository } from '../../domain/repositories/audit-log.repository';
import { RunbookRepository } from '../../domain/repositories/runbook.repository';
import { RealTimeService } from '../../domain/interfaces/real-time.service';
import { Incident, IncidentStatus, AuditAction, User, RealTimeEvent } from '@liveops/shared';
import { AppDataSource } from '../../data-source';

export class IncidentService {
  constructor(
    private incidentRepo: IncidentRepository,
    private runbookRepo: RunbookRepository,
    private auditLogRepo: AuditLogRepository,
    private realTimeService: RealTimeService
  ) {}

  async findAll(limit: number, offset: number, filters?: IncidentFilters): Promise<{ data: Incident[]; total: number }> {
    return this.incidentRepo.findAll(limit, offset, filters);
  }

  async findById(id: string): Promise<Incident | null> {
    return this.incidentRepo.findById(id);
  }

  async create(data: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'runbooks'>, user: User): Promise<Incident> {
    return AppDataSource.transaction(async (tx) => {
      const incident = await this.incidentRepo.create(data, tx);
      console.log('Created incident:', incident);
      console.log('By User:', user);
      await this.auditLogRepo.create({
        entityId: incident.id,
        entityType: 'incident',
        action: AuditAction.CREATE,
        actorId: user.id,
        actorUsername: user.username,
        changes: data,
      }, tx);

      this.realTimeService.notify(RealTimeEvent.INCIDENT_CREATED, incident);
      return incident;
    });
  }

  async update(id: string, data: Partial<Incident>, version: number, user: User): Promise<Incident> {
    return AppDataSource.transaction(async (tx) => {
      const currentIncident = await this.incidentRepo.findById(id);
      if (!currentIncident) {
        throw new Error('Incident not found');
      }

      if (currentIncident.version !== version) {
        throw new Error('Conflict: Incident has been modified by another user');
      }

      if (data.status) {
        this.validateStatusTransition(currentIncident.status, data.status);
      }

      // Capture changes for audit log
      const changes: Record<string, any> = {};
      if (data.title && data.title !== currentIncident.title) changes['title'] = { from: currentIncident.title, to: data.title };
      if (data.description && data.description !== currentIncident.description) changes['description'] = { from: currentIncident.description, to: data.description };
      if (data.status && data.status !== currentIncident.status) changes['status'] = { from: currentIncident.status, to: data.status };
      if (data.severity && data.severity !== currentIncident.severity) changes['severity'] = { from: currentIncident.severity, to: data.severity };

      const updatedIncident = await this.incidentRepo.update(id, data, version, tx);

      if (Object.keys(changes).length > 0) {
        await this.auditLogRepo.create({
          entityId: id,
          entityType: 'incident',
          action: AuditAction.UPDATE,
          actorId: user.id,
          actorUsername: user.username,
          changes,
        }, tx);
      }

      this.realTimeService.notify(RealTimeEvent.INCIDENT_UPDATED, updatedIncident);
      return updatedIncident;
    });
  }

  async close(id: string, user: User): Promise<Incident> {
    return AppDataSource.transaction(async (tx) => {
      const currentIncident = await this.incidentRepo.findById(id);
      if (!currentIncident) {
        throw new Error('Incident not found');
      }

      if (currentIncident.status !== IncidentStatus.MITIGATED) {
        throw new Error(`Invalid status transition from ${currentIncident.status} to ${IncidentStatus.CLOSED}. Incident must be MITIGATED first.`);
      }

      await this.incidentRepo.close(id, tx);

      await this.auditLogRepo.create({
        entityId: id,
        entityType: 'incident',
        action: AuditAction.UPDATE,
        actorId: user.id,
        actorUsername: user.username,
        changes: { status: { from: currentIncident.status, to: IncidentStatus.CLOSED } },
      }, tx);

      const closedIncident = await this.incidentRepo.findById(id);
      this.realTimeService.notify(RealTimeEvent.INCIDENT_UPDATED, closedIncident);
      return closedIncident!;
    });
  }

  async attachRunbook(incidentId: string, runbookId: string, user: User): Promise<void> {
    await AppDataSource.transaction(async (tx) => {
      const incident = await this.incidentRepo.findById(incidentId);
      if (!incident) throw new Error('Incident not found');

      const runbook = await this.runbookRepo.findById(runbookId);
      if (!runbook) throw new Error('Runbook not found');

      // Check if already attached
      const isAttached = incident.runbooks?.some(r => r.id === runbookId);
      if (isAttached) {
          return; // Idempotent
      }

      await this.incidentRepo.addRunbook(incidentId, runbookId, tx);

      await this.auditLogRepo.create({
        entityId: incidentId,
        entityType: 'incident',
        action: AuditAction.UPDATE,
        actorId: user.id,
        actorUsername: user.username,
        changes: { runbooks: { added: runbookId, title: runbook.title } },
      }, tx);

      // Fetch fresh incident for notification
      const updatedIncident = await this.incidentRepo.findById(incidentId);
      this.realTimeService.notify(RealTimeEvent.INCIDENT_UPDATED, updatedIncident);
    });
  }

  async detachRunbook(incidentId: string, runbookId: string, user: User): Promise<void> {
    await AppDataSource.transaction(async (tx) => {
      const incident = await this.incidentRepo.findById(incidentId);
      if (!incident) throw new Error('Incident not found');

      const runbook = await this.runbookRepo.findById(runbookId);
      // Even if runbook doesn't exist anymore, we might want to try removing the relation, 
      // but strictly speaking we should check. If it's hard deleted, the relation might be gone or consistent.
      // We'll assume strict integrity.

      await this.incidentRepo.removeRunbook(incidentId, runbookId, tx);

      await this.auditLogRepo.create({
        entityId: incidentId,
        entityType: 'incident',
        action: AuditAction.UPDATE,
        actorId: user.id,
        actorUsername: user.username,
        changes: { runbooks: { removed: runbookId, title: runbook?.title || 'Unknown' } },
      }, tx);

      // Fetch fresh incident for notification
      const updatedIncident = await this.incidentRepo.findById(incidentId);
      this.realTimeService.notify(RealTimeEvent.INCIDENT_UPDATED, updatedIncident);
    });
  }

  async findAuditLogs(incidentId: string): Promise<any[]> {
    return this.auditLogRepo.findByEntity(incidentId);
  }

  private validateStatusTransition(current: IncidentStatus, next: IncidentStatus): void {
    if (current === next) return;

    const flow = [
      IncidentStatus.NEW,
      IncidentStatus.TRIAGED,
      IncidentStatus.INVESTIGATING,
      IncidentStatus.MITIGATED,
      IncidentStatus.CLOSED,
    ];

    const currentIndex = flow.indexOf(current);
    const nextIndex = flow.indexOf(next);

    // Only allow moving forward one step
    if (nextIndex !== currentIndex + 1) {
      throw new Error(`Invalid status transition from ${current} to ${next}`);
    }
  }
}
