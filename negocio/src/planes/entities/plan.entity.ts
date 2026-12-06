import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Valores permitidos para el tipo de plan; se exporta para reutilizar en validaciones y filtros.
 */
export const TIPOS_PLAN = ['mensual', 'trimestral', 'anual'] as const;

/**
 * Tipo TypeScript derivado de los valores permitidos de TIPOS_PLAN.
 */
export type TipoPlan = (typeof TIPOS_PLAN)[number];

/**
 * Entidad que representa un plan de membresía en la tabla `planes`.
 */
@Entity('planes')
export class Plan {
  /**
   * Identificador único autoincremental del plan (clave primaria).
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Nombre comercial único del plan (máximo 100 caracteres).
   */
  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  /**
   * Periodicidad del plan (mensual, trimestral o anual).
   */
  @Column({ type: 'varchar', length: 20 })
  tipo: string;

  /**
   * Precio del plan en formato decimal con 2 decimales.
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  /**
   * Cantidad de días de vigencia que otorga el plan.
   */
  @Column({ type: 'int' })
  duracionDias: number;

  /**
   * Número de clases semanales incluidas en el plan.
   */
  @Column({ type: 'int' })
  clasesSemanales: number;

  /**
   * Estado lógico del plan; por defecto se crea activo (true).
   */
  @Column({ type: 'boolean', default: true })
  activo: boolean;

  /**
   * Fecha y hora de creación asignada automáticamente por TypeORM.
   */
  @CreateDateColumn()
  fechaCreacion: Date;
}