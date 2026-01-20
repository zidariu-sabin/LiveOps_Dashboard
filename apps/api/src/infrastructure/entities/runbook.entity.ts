import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany } from 'typeorm';
import { IncidentEntity } from './incident.entity';

@Entity('runbooks')
export class RunbookEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text')
  content!: string;

  @Column('simple-array')
  tags!: string[];

  @ManyToMany(() => IncidentEntity, (incident) => incident.runbooks)
  incidents!: IncidentEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
