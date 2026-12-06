import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Estados válidos para una membresía.
 */
export const ESTADOS_MEMBRESIA = ['vigente', 'vencida', 'cancelada'] as const;
export type EstadoMembresia = (typeof ESTADOS_MEMBRESIA)[number];

/**
 * Entidad que representa una membresía adquirida por un socio en la tabla `membresias`.
 * Se almacenan socioId y planId como números simples sin relaciones TypeORM.
 */
@Entity('membresias')
export class Membresia {
  /**
   * Identificador único autoincremental (clave primaria).
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Identificador del socio asociado a la membresía.
   */
  @Column({ type: 'int' })
  socioId: number;

  /**
   * Identificador del plan contratado.
   */
  @Column({ type: 'int' })
  planId: number;

  /**
   * Fecha de inicio de vigencia en formato YYYY-MM-DD.
   */
  @Column({ type: 'date' })
  fechaInicio: string;

  /**
   * Fecha de fin de vigencia en formato YYYY-MM-DD (fechaInicio + duracionDias del plan).
   */
  @Column({ type: 'date' })
  fechaFin: string;

  /**
   * Estado actual de la membresía: vigente, vencida o cancelada.
   */
  @Column({ type: 'varchar', length: 20, default: 'vigente' })
  estado: EstadoMembresia;

  /**
   * Precio del plan congelado al momento de la compra o renovación.
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioPagado: number;

  /**
   * Fecha y hora de creación del registro en base de datos.
   */
  @CreateDateColumn()
  fechaCreacion: Date;
}
