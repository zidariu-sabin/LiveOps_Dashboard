import 'reflect-metadata';
import { IncidentService } from './incident.service';
import { IncidentRepository } from '../../domain/repositories/incident.repository';
import { AuditLogRepository } from '../../domain/repositories/audit-log.repository';
import { RunbookRepository } from '../../domain/repositories/runbook.repository';
import { RealTimeService } from '../../domain/interfaces/real-time.service';
import { AppDataSource } from '../../data-source';
import { Incident, IncidentStatus, IncidentSeverity, User, RealTimeEvent, AuditAction, UserRole } from '@liveops/shared';

// Mock AppDataSource
jest.mock('../../data-source', () => ({
  AppDataSource: {
    transaction: jest.fn((cb) => cb('MOCK_TRANSACTION_MANAGER')),
  },
}));

describe('IncidentService', () => {
  let service: IncidentService;
  let incidentRepo: jest.Mocked<IncidentRepository>;
  let runbookRepo: jest.Mocked<RunbookRepository>;
  let auditLogRepo: jest.Mocked<AuditLogRepository>;
  let realTimeService: jest.Mocked<RealTimeService>;

  const mockUser: User = {
    id: 'user-123',
    username: 'testuser',
    role: UserRole.ADMIN,
    createdAt: new Date(),
  };

  const mockIncident: Incident = {
    id: 'inc-1',
    title: 'Test Incident',
    description: 'Test Description',
    status: IncidentStatus.NEW,
    severity: IncidentSeverity.LOW,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    runbooks: [],
  };

  beforeEach(() => {
    incidentRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      close: jest.fn(),
      addRunbook: jest.fn(),
      removeRunbook: jest.fn(),
    } as any;

    runbookRepo = {
      findById: jest.fn(),
    } as any;

    auditLogRepo = {
      create: jest.fn(),
      findByEntity: jest.fn(),
    } as any;

    realTimeService = {
      notify: jest.fn(),
    } as any;

    service = new IncidentService(
      incidentRepo,
      runbookRepo,
      auditLogRepo,
      realTimeService
    );

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return incidents and total count', async () => {
      const result = { data: [mockIncident], total: 1 };
      incidentRepo.findAll.mockResolvedValue(result);

      const response = await service.findAll(10, 0);

      expect(incidentRepo.findAll).toHaveBeenCalledWith(10, 0, undefined);
      expect(response).toEqual(result);
    });

    it('should pass filters to repository', async () => {
        const filters = { status: IncidentStatus.NEW };
        const result = { data: [], total: 0 };
        incidentRepo.findAll.mockResolvedValue(result);
  
        await service.findAll(10, 0, filters);
  
        expect(incidentRepo.findAll).toHaveBeenCalledWith(10, 0, filters);
      });
  });

  describe('findById', () => {
    it('should return incident by id', async () => {
      incidentRepo.findById.mockResolvedValue(mockIncident);

      const response = await service.findById('inc-1');

      expect(incidentRepo.findById).toHaveBeenCalledWith('inc-1');
      expect(response).toEqual(mockIncident);
    });
  });

  describe('create', () => {
    it('should create incident, audit log, and notify realtime', async () => {
      const createData = {
        title: 'New Incident',
        description: 'Desc',
        status: IncidentStatus.NEW,
        severity: IncidentSeverity.HIGH,
      };

      const createdIncident = { ...mockIncident, ...createData };
      incidentRepo.create.mockResolvedValue(createdIncident);

      const result = await service.create(createData, mockUser);

      expect(AppDataSource.transaction).toHaveBeenCalled();
      expect(incidentRepo.create).toHaveBeenCalledWith(createData, 'MOCK_TRANSACTION_MANAGER');
      expect(auditLogRepo.create).toHaveBeenCalledWith({
        entityId: createdIncident.id,
        entityType: 'incident',
        action: AuditAction.CREATE,
        actorId: mockUser.id,
        actorUsername: mockUser.username,
        changes: createData,
      }, 'MOCK_TRANSACTION_MANAGER');
      expect(realTimeService.notify).toHaveBeenCalledWith(RealTimeEvent.INCIDENT_CREATED, createdIncident);
      expect(result).toEqual(createdIncident);
    });
  });

  describe('update', () => {
    it('should update incident if version matches', async () => {
      incidentRepo.findById.mockResolvedValue(mockIncident);
      const updateData = { title: 'Updated Title' };
      const updatedIncident = { ...mockIncident, title: 'Updated Title', version: 2 };
      incidentRepo.update.mockResolvedValue(updatedIncident);

      const result = await service.update('inc-1', updateData, 1, mockUser);

      expect(incidentRepo.findById).toHaveBeenCalledWith('inc-1');
      expect(incidentRepo.update).toHaveBeenCalledWith('inc-1', updateData, 1, 'MOCK_TRANSACTION_MANAGER');
      expect(auditLogRepo.create).toHaveBeenCalledWith(expect.objectContaining({
        action: AuditAction.UPDATE,
        changes: { title: { from: mockIncident.title, to: updateData.title } }
      }), 'MOCK_TRANSACTION_MANAGER');
      expect(realTimeService.notify).toHaveBeenCalledWith(RealTimeEvent.INCIDENT_UPDATED, updatedIncident);
      expect(result).toEqual(updatedIncident);
    });

    it('should throw error on version mismatch', async () => {
      incidentRepo.findById.mockResolvedValue(mockIncident); // version 1

      await expect(service.update('inc-1', {}, 0, mockUser)).rejects.toThrow('Conflict');
    });

    it('should throw error on invalid status transition', async () => {
      incidentRepo.findById.mockResolvedValue(mockIncident); // status NEW
      // NEW -> INVESTIGATING is invalid (skip TRIAGED)
      const updateData = { status: IncidentStatus.INVESTIGATING };

      await expect(service.update('inc-1', updateData, 1, mockUser)).rejects.toThrow('Invalid status transition');
    });
  });

  describe('close', () => {
    it('should close incident if MITIGATED', async () => {
        const mitigatedIncident = { ...mockIncident, status: IncidentStatus.MITIGATED };
        incidentRepo.findById.mockResolvedValueOnce(mitigatedIncident)
            .mockResolvedValueOnce({ ...mitigatedIncident, status: IncidentStatus.CLOSED }); // Second call returns closed

        const result = await service.close('inc-1', mockUser);

        expect(incidentRepo.close).toHaveBeenCalledWith('inc-1', 'MOCK_TRANSACTION_MANAGER');
        expect(auditLogRepo.create).toHaveBeenCalledWith(expect.objectContaining({
            action: AuditAction.UPDATE,
            changes: { status: { from: IncidentStatus.MITIGATED, to: IncidentStatus.CLOSED } }
        }), 'MOCK_TRANSACTION_MANAGER');
        expect(realTimeService.notify).toHaveBeenCalledWith(RealTimeEvent.INCIDENT_UPDATED, expect.objectContaining({ status: IncidentStatus.CLOSED }));
    });

    it('should throw error if not MITIGATED', async () => {
        incidentRepo.findById.mockResolvedValue(mockIncident); // NEW

        await expect(service.close('inc-1', mockUser)).rejects.toThrow('Incident must be MITIGATED first');
    });
  });
});
