import { IncidentRepository } from '../../domain/repositories/incident.repository';
import { IncidentEntity } from '../entities/incident.entity';
import { AppDataSource } from '../../data-source';
import { Incident } from '@liveops/shared';
import { Repository } from 'typeorm';

export class TypeOrmIncidentRepository implements IncidentRepository {
  private repo: Repository<IncidentEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(IncidentEntity);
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

  async create(incidentData: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<Incident> {
    const incident = this.repo.create(incidentData);
    return this.repo.save(incident);
  }

  async update(id: string, incidentData: Partial<Incident>, version: number): Promise<Incident> {
    const incident = await this.repo.preload({
      id,
      ...incidentData,
      version: version
    });

    if (!incident) {
      throw new Error('Incident not found');
    }

    return this.repo.save(incident);
  }
}