import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany } from 'typeorm';
import { IncidentEntity } from './incident.entity';

@Entity('runbooks')
export class RunbookEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  title!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'simple-array' })
  tags!: string[];

  @ManyToMany(() => IncidentEntity, (incident) => incident.runbooks)
  incidents!: IncidentEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
