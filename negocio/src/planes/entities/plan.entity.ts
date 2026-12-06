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
  // Identificador único autoincremental del plan.
  @PrimaryGeneratedColumn()
  id: number;

  // Nombre comercial del plan, con un máximo de 100 caracteres y valor único.
  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  // Periodicidad del plan, por ejemplo mensual, trimestral o anual.
  @Column({ type: 'varchar', length: 20 })
  tipo: string;

  // Precio del plan con dos decimales.
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  // Cantidad de días durante los cuales el plan permanece vigente.
  @Column({ type: 'int' })
  duracionDias: number;

  // Número máximo de clases semanales que incluye el plan.
  @Column({ type: 'int' })
  clasesSemanales: number;

  // Indica si el plan se encuentra activo. Por defecto, se crea activo.
  @Column({ type: 'boolean', default: true })
  activo: boolean;

  // Registra automáticamente la fecha y hora en que se crea el plan.
  @CreateDateColumn()
  fechaCreacion: Date;
}
