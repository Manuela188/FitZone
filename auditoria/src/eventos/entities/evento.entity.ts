import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('eventos_auditoria')
export class EventoAuditoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  servicioOrigen: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  usuarioId: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  rol: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  entidad: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  entidadId: string | null;

  @Column({ type: 'varchar', length: 30 })
  tipoAccion: string;

  @Column({ type: 'varchar', length: 10 })
  metodo: string;

  @Column({ type: 'varchar', length: 255 })
  ruta: string;

  @Column({ type: 'varchar', length: 45 })
  ip: string;

  @Column({ type: 'int' })
  codigoRespuesta: number;

  @Column({ type: 'datetime' })
  fecha: Date;
}
