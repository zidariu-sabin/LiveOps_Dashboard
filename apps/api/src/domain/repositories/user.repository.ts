import { User } from '@liveops/shared';

export interface UserRepository {
  findByUsername(username: string): Promise<User | null>;
  findByUsernameWithPassword(username: string): Promise<(User & { passwordHash: string }) | null>;
  findById(id: string): Promise<User | null>;
  create(user: Omit<User, 'id' | 'createdAt'> & { passwordHash: string }): Promise<User>;
}