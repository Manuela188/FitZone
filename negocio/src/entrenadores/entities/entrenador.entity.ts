import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('entrenadores')
export class Entrenador {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'int', unique: true })
  usuarioId: number;
  @Column({ type: 'varchar', length: 100 })
  nombre: string;
  @Column({ type: 'varchar', length: 100 })
  especialidad: string;
  @Column({ type: 'varchar', length: 120, unique: true })
  correo: string;
  @Column({ type: 'boolean', default: true })
  activo: boolean;
}