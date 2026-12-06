import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('socios')
export class Socio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
