import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('membresias')
export class Membresia {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  socioId: number;

  @Column({ type: 'int' })
  planId: number;

  @Column({ type: 'date' })
  fechaInicio: Date;

  @Column({ type: 'date' })
  fechaFin: Date;

  @Column({ type: 'varchar', length: 30 })
  estado: string;
}
