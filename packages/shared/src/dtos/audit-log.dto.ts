import { AuditAction } from '../index';

export class AuditLogDto {
  id!: string;
  entityId!: string;
  entityType!: string;
  action!: AuditAction;
  actorUsername!: string;
  timestamp!: Date;
  changes?: any;
}

export class CreateAuditLogDto {
  entityId!: string;
  entityType!: 'incident' | 'runbook' | 'user';
  action!: AuditAction;
  actorId!: string;
  actorUsername!: string;
  changes?: Record<string, any>;
}
