import { AuditLogRepository } from '../../domain/repositories/audit-log.repository';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { AppDataSource } from '../../data-source';
import { AuditLog } from '@liveops/shared';
import { Repository } from 'typeorm';

export class TypeOrmAuditLogRepository implements AuditLogRepository {
  private repo: Repository<AuditLogEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(AuditLogEntity);
  }

  async findByEntity(entityId: string): Promise<AuditLog[]> {
    return this.repo.find({
      where: { entityId },
      order: { timestamp: 'DESC' },
    });
  }

  async create(auditLogData: Omit<AuditLog, 'id' | 'timestamp'>): Promise<AuditLog> {
    const auditLog = this.repo.create(auditLogData);
    return this.repo.save(auditLog);
  }
} 