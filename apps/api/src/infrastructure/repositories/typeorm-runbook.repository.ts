import { RunbookRepository } from '../../domain/repositories/runbook.repository';
import { RunbookEntity } from '../entities/runbook.entity';
import { AppDataSource } from '../../data-source';
import { Runbook } from '@liveops/shared';
import { Repository, ILike } from 'typeorm';

export class TypeOrmRunbookRepository implements RunbookRepository {
  private repo: Repository<RunbookEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(RunbookEntity);
  }

  async findAll(search?: string): Promise<Runbook[]> {
    const where = search
      ? [
          { title: ILike(`%${search}%`) },
          { content: ILike(`%${search}%`) },
        ]
      : {};
      
    return this.repo.find({
      where,
      order: { title: 'ASC' },
    });
  }

  async findById(id: string): Promise<Runbook | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(runbookData: Omit<Runbook, 'id' | 'createdAt' | 'updatedAt'>): Promise<Runbook> {
    const runbook = this.repo.create(runbookData);
    return this.repo.save(runbook);
  }

  async update(id: string, runbookData: Partial<Runbook>): Promise<Runbook> {
    const runbook = await this.repo.preload({
      id,
      ...runbookData,
    });

    if (!runbook) {
      throw new Error('Runbook not found');
    }

    return this.repo.save(runbook);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}