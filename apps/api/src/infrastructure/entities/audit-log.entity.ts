import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { AuditAction } from '@liveops/shared';

@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  entityId!: string;

  @Column()
  entityType!: 'incident' | 'runbook' | 'user';

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action!: AuditAction;

  @Column()
  actorId!: string;

  @Column()
  actorUsername!: string;

  @Column('simple-json', { nullable: true })
  changes?: Record<string, any>;

  @CreateDateColumn()
  timestamp!: Date;
}