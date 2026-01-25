export enum IncidentStatus {
  NEW = 'new',
  TRIAGED = 'triaged',
  INVESTIGATING = 'investigating',
  MITIGATED = 'mitigated',
  CLOSED = 'closed',
}

export enum IncidentSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
  VIEWER = 'viewer',
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  version: number;
  runbooks?: Runbook[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Runbook {
  id: string;
  title: string;
  content: string;
  tags: string[];
  incidents?: Incident[];
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: Date;
}



export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
}



export interface AuditLog {
  id: string;
  entityId: string;
  entityType: 'incident' | 'runbook' | 'user';
  action: AuditAction;
  actorId: string;
  actorUsername: string; // Denormalized for easier display
  changes?: Record<string, any>; // JSON blob of changes
  timestamp: Date;
}

export * from './dtos/index';
export * from './real-time';
