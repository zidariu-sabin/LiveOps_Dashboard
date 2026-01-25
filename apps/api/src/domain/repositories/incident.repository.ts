import { Incident, IncidentStatus, IncidentSeverity } from '@liveops/shared';

export interface IncidentFilters {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  search?: string;
}

export interface IncidentRepository {
  findAll(limit: number, offset: number, filters?: IncidentFilters): Promise<{ data: Incident[]; total: number }>;
  findById(id: string): Promise<Incident | null>;
  create(incident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'version'>, tx?: unknown): Promise<Incident>;
  update(id: string, incident: Partial<Incident>, version: number, tx?: unknown): Promise<Incident>;
  close(id: string, tx?: unknown): Promise<void>;
  addRunbook(incidentId: string, runbookId: string, tx?: unknown): Promise<void>;
  removeRunbook(incidentId: string, runbookId: string, tx?: unknown): Promise<void>;
}