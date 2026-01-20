  import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  entityId!: string;

  @Column()
  entityType!: string; // e.g., 'Incident'

  @Column()
  action!: string; // e.g., 'status_change', 'created'

  @Column('jsonb', { nullable: true })
  payload!: any; // To store changes (old vs new)

  @Column()
  actorId!: string;

  @Column()
  actorName!: string;

  @CreateDateColumn()
  timestamp!: Date;
}
