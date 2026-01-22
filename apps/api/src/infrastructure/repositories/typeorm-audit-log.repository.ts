import { AuditLogRepository } from '../../domain/repositories/audit-log.repository';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { AppDataSource } from '../../data-source';
import { AuditLog } from '@liveops/shared';
import { Repository, EntityManager } from 'typeorm';

export class TypeOrmAuditLogRepository implements AuditLogRepository {
  private repo: Repository<AuditLogEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(AuditLogEntity);
  }

  private getRepo(tx?: unknown): Repository<AuditLogEntity> {
    if (tx && (tx as EntityManager).getRepository) {
      return (tx as EntityManager).getRepository(AuditLogEntity);
    }
    return this.repo;
  }

  async findByEntity(entityId: string): Promise<AuditLog[]> {
    return this.repo.find({
      where: { entityId },
      order: { timestamp: 'DESC' },
    });
  }

  async create(auditLogData: Omit<AuditLog, 'id' | 'timestamp'>, tx?: unknown): Promise<AuditLog> {
    const repo = this.getRepo(tx);
    const auditLog = repo.create(auditLogData);
    return repo.save(auditLog);
  }
} 