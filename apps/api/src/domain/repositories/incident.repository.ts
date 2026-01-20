import { Incident } from '@liveops/shared';

export interface IncidentRepository {
  findAll(limit: number, offset: number): Promise<Incident[]>;
  findById(id: string): Promise<Incident | null>;
  create(incident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<Incident>;
  update(id: string, incident: Partial<Incident>, version: number): Promise<Incident>;
}