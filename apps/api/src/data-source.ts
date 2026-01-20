import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { UserEntity } from './infrastructure/entities/user.entity';
import { IncidentEntity } from './infrastructure/entities/incident.entity';
import { RunbookEntity } from './infrastructure/entities/runbook.entity';
import { AuditLogEntity } from './infrastructure/entities/audit-log.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env?.['DB_HOST'] || 'localhost',
  port: parseInt(process.env?.['DB_PORT'] || '5432'),
  username: process.env?.['DB_USERNAME'] || 'admin',
  password: process.env?.['DB_PASSWORD'] || 'password',
  database: process.env?.['DB_NAME'] || 'liveops_dashboard',
  synchronize: true, // Only for development
  logging: true,
  entities: [UserEntity, IncidentEntity, RunbookEntity, AuditLogEntity],
  subscribers: [],
  migrations: [],
});
