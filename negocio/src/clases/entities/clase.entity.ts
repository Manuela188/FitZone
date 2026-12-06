import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('clases')
export class Clase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 50 })
  tipo: string;

  @Column({ type: 'int' })
  entrenadorId: number;

  @Column({ type: 'datetime' })
  fechaHoraInicio: Date;

  @Column({ type: 'datetime' })
  fechaHoraFin: Date;

  @Column({ type: 'int' })
  cupo: number;

  @Column({ type: 'varchar', length: 30, default: 'programada' })
  estado: string;
}
}
