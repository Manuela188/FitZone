import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

/**
 * Entidad de dominio que representa a un socio registrado en FitZone.
 * Pertenece a la base de datos propia del microservicio de Negocio sin llaves
 * foráneas hacia otros servicios.
 */
@Entity('socios')
export class Socio {
  /**
   * Identificador único autoincremental del socio.
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Documento de identidad único del socio (máximo 20 caracteres).
   */
  @Column({ length: 20, unique: true })
  documento: string;

  /**
   * Nombre del socio (obligatorio, máximo 100 caracteres).
   */
  @Column({ length: 100 })
  nombre: string;

  /**
   * Apellido del socio (obligatorio, máximo 100 caracteres).
   */
  @Column({ length: 100 })
  apellido: string;

  /**
   * Correo electrónico único del socio (máximo 150 caracteres).
   */
  @Column({ length: 150, unique: true })
  correo: string;

  /**
   * Teléfono de contacto del socio (opcional, máximo 20 caracteres).
   */
  @Column({ length: 20, nullable: true })
  telefono?: string;

  /**
   * Indica si el socio está activo (`true` por defecto) para permitir
   * desactivaciones lógicas sin eliminar registros.
   */
  @Column({ default: true })
  activo: boolean;

  /**
   * Identificador del usuario asociado en el servicio de Autenticación
   * (opcional y sin llave foránea por desacoplamiento de bases de datos).
   */
  @Column({ type: 'int', nullable: true })
  usuarioId?: number;

  /**
   * Fecha y hora en que se crea el registro del socio.
   */
  @CreateDateColumn()
  fechaCreacion: Date;
}