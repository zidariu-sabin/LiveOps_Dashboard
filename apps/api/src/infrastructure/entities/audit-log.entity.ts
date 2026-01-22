import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { AuditAction } from '@liveops/shared';

@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  entityId!: string;

  @Column({ type: 'varchar' })
  entityType!: 'incident' | 'runbook' | 'user';

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action!: AuditAction;

  @Column({ type: 'varchar' })
  actorId!: string;

  @Column({ type: 'varchar' })
  actorUsername!: string;

  @Column({ type: 'simple-json', nullable: true })
  changes?: Record<string, any>;

  @CreateDateColumn()
  timestamp!: Date;
}