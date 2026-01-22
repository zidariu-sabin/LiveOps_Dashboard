import { Runbook } from '@liveops/shared';

export interface RunbookRepository {
  findAll(search?: string): Promise<Runbook[]>;
  findById(id: string): Promise<Runbook | null>;
  create(runbook: Omit<Runbook, 'id' | 'createdAt' | 'updatedAt'>): Promise<Runbook>;
  update(id: string, runbook: Partial<Runbook>): Promise<Runbook>;
  delete(id: string): Promise<void>;
}