import { IncidentRepository } from '../../domain/repositories/incident.repository';
import { IncidentEntity } from '../entities/incident.entity';
import { AppDataSource } from '../../data-source';
import { Incident, IncidentStatus } from '@liveops/shared';
import { Repository, EntityManager } from 'typeorm';

export class TypeOrmIncidentRepository implements IncidentRepository {
  private repo: Repository<IncidentEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(IncidentEntity);
  }

  private getRepo(tx?: unknown): Repository<IncidentEntity> {
    if (tx && (tx as EntityManager).getRepository) {
      return (tx as EntityManager).getRepository(IncidentEntity);
    }
    return this.repo;
  }

  async findAll(limit: number, offset: number): Promise<Incident[]> {
    return this.repo.find({
      take: limit,
      skip: offset,
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Incident | null> {
    return this.repo.findOne({ where: { id }, relations: ['runbooks'] });
  }

  async create(incidentData: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'version'>, tx?: unknown): Promise<Incident> {
    const repo = this.getRepo(tx);
    const incident = repo.create(incidentData);
    return repo.save(incident);
  }

  async update(id: string, incidentData: Partial<Incident>, version: number, tx?: unknown): Promise<Incident> {
    const repo = this.getRepo(tx);

    // Filter out fields that shouldn't be manually updated via this payload
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, version: _v, createdAt: _c, updatedAt: _u, ...updateFields } = incidentData as any;

    // Use QueryBuilder for atomic optimistic concurrency control.
    // We update only if the ID matches AND the version matches.
    const updateResult = await repo.createQueryBuilder()
      .update(IncidentEntity)
      .set({
        ...updateFields,
        version: version + 1,
        updatedAt: new Date(), // Manual update required when using QueryBuilder
      })
      .where('id = :id AND version = :version', { id, version })
      .execute();

    if (updateResult.affected === 0) {
      // If no rows were updated, check if it's because the incident doesn't exist
      // or if it's a version mismatch (conflict).
      const exists = await repo.findOne({ where: { id } });
      if (!exists) {
        throw new Error('Incident not found');
      }
      throw new Error('Conflict: Incident has been modified by another user');
    }

    // Return the updated incident
    const updated = await repo.findOne({ 
      where: { id }, 
      relations: ['runbooks'] 
    });
    
    if (!updated) {
      throw new Error('Incident not found after update');
    }

    return updated;
  }

  async close(id: string, tx?: unknown): Promise<void> {
    const repo = this.getRepo(tx);
    await repo.update(id, { status: IncidentStatus.CLOSED });
  }

  async addRunbook(incidentId: string, runbookId: string, tx?: unknown): Promise<void> {
    const manager = (tx as EntityManager) || AppDataSource.manager;
    
    await manager.createQueryBuilder()
      .relation(IncidentEntity, 'runbooks')
      .of(incidentId)
      .add(runbookId);
  }

  async removeRunbook(incidentId: string, runbookId: string, tx?: unknown): Promise<void> {
    const manager = (tx as EntityManager) || AppDataSource.manager;
    
    await manager.createQueryBuilder()
      .relation(IncidentEntity, 'runbooks')
      .of(incidentId)
      .remove(runbookId);
  }
}