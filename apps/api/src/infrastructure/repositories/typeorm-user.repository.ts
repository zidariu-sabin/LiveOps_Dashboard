import { UserRepository } from '../../domain/repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { AppDataSource } from '../../data-source';
import { User } from '@liveops/shared';
import { Repository } from 'typeorm';

export class TypeOrmUserRepository implements UserRepository {
  private repo: Repository<UserEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(UserEntity);
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.repo.findOne({ where: { username } });
  }

  async findByUsernameWithPassword(username: string): Promise<(User & { passwordHash: string }) | null> {
    const user = await this.repo.createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.username = :username', { username })
      .getOne();

    if (!user) return null;

    return {
      ...user,
      passwordHash: user.password,
    };
  }

  async findById(id: string): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(user: Omit<User, 'id' | 'createdAt'> & { passwordHash: string }): Promise<User> {
    const newUser = this.repo.create({
      username: user.username,
      password: user.passwordHash,
      role: user.role,
    });
    return this.repo.save(newUser);
  }
}