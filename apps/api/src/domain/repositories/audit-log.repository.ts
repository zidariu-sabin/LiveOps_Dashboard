import { AuditLog } from '@liveops/shared';

export interface AuditLogRepository {
  findByEntity(entityId: string): Promise<AuditLog[]>;
  create(auditLog: Omit<AuditLog, 'id' | 'timestamp'>, tx?: unknown): Promise<AuditLog>;
}