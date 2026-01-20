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
  createdAt: Date;
  updatedAt: Date;
}

export interface Runbook {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: Date;
}