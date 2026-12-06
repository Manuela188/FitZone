import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('planes')
export class Plan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  clasesSemanales: number;
}
