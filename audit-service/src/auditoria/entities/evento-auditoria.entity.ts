import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('eventos_auditoria')
export class EventoAuditoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  servicioOrigen: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  usuarioId: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  rol: string | null;

  @Column({ type: 'varchar', length: 50 })
  tipoAccion: string;

  @Column({ type: 'varchar', length: 15 })
  metodo: string;

  @Column({ type: 'varchar', length: 500 })
  ruta: string;

  @Column({ type: 'varchar', length: 45 })
  ip: string;

  @Column({ type: 'int' })
  codigoRespuesta: number;

  @Column({ type: 'datetime' })
  fecha: Date;
}
