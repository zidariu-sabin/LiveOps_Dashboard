import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { IncidentStatus, IncidentSeverity } from '@liveops/shared';
import { RunbookEntity } from './runbook.entity';

@Entity('incidents')
export class IncidentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({
    type: 'enum',
    enum: IncidentStatus,
    default: IncidentStatus.NEW,
  })
  status!: IncidentStatus;

  @Column({
    type: 'enum',
    enum: IncidentSeverity,
    default: IncidentSeverity.MEDIUM,
  })
  severity!: IncidentSeverity;

  @VersionColumn()
  version!: number;

  @ManyToMany(() => RunbookEntity, (runbook) => runbook.incidents)
  @JoinTable({ name: 'incident_runbooks' })
  runbooks!: RunbookEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
