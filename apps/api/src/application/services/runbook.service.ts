import { RunbookRepository } from '../../domain/repositories/runbook.repository';
import { AuditLogRepository } from '../../domain/repositories/audit-log.repository';
import { Runbook, AuditAction, User } from '@liveops/shared';

export class RunbookService {
  constructor(
    private runbookRepo: RunbookRepository,
    private auditLogRepo: AuditLogRepository
  ) {}

  async findAll(search?: string): Promise<Runbook[]> {
    return this.runbookRepo.findAll(search);
  }

  async findById(id: string): Promise<Runbook | null> {
    return this.runbookRepo.findById(id);
  }

  async create(data: Omit<Runbook, 'id' | 'createdAt' | 'updatedAt' | 'incidents'>, user: User): Promise<Runbook> {
    const runbook = await this.runbookRepo.create(data);

    await this.auditLogRepo.create({
      entityId: runbook.id,
      entityType: 'runbook',
      action: AuditAction.CREATE,
      actorId: user.id,
      actorUsername: user.username,
      changes: data,
    });

    return runbook;
  }

  async update(id: string, data: Partial<Runbook>, user: User): Promise<Runbook> {
    const currentRunbook = await this.runbookRepo.findById(id);
    if (!currentRunbook) {
      throw new Error('Runbook not found');
    }

    const changes: Record<string, any> = {};
    if (data.title && data.title !== currentRunbook.title) changes['title'] = { from: currentRunbook.title, to: data.title };
    if (data.content && data.content !== currentRunbook.content) changes['content'] = { from: currentRunbook.content, to: data.content };
    if (data.tags && JSON.stringify(data.tags) !== JSON.stringify(currentRunbook.tags)) changes['tags'] = { from: currentRunbook.tags, to: data.tags };

    const updatedRunbook = await this.runbookRepo.update(id, data);

    if (Object.keys(changes).length > 0) {
      await this.auditLogRepo.create({
        entityId: id,
        entityType: 'runbook',
        action: AuditAction.UPDATE,
        actorId: user.id,
        actorUsername: user.username,
        changes,
      });
    }

    return updatedRunbook;
  }

  async delete(id: string, user: User): Promise<void> {
    const runbook = await this.runbookRepo.findById(id);
    if (!runbook) {
      throw new Error('Runbook not found');
    }

    await this.runbookRepo.delete(id);

    await this.auditLogRepo.create({
      entityId: id,
      entityType: 'runbook',
      action: AuditAction.DELETE, // Ensure DELETE is in AuditAction enum or cast if strictly typed
      actorId: user.id,
      actorUsername: user.username,
      changes: { title: runbook.title } // Keep a record of what was deleted
    });
  }
}
