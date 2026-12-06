import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

/**
 * Entidad que representa a un socio registrado en FitZone.
 * Pertenece al microservicio de Negocio y no tiene llaves foráneas
 * hacia otros microservicios.
 */
@Entity('socios')
export class Socio {
  /**
   * Identificador único autoincremental del socio.
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Documento de identidad único del socio.
   */
  @Column({ length: 20, unique: true })
  documento: string;

  /**
   * Nombre del socio.
   */
  @Column({ length: 100 })
  nombre: string;

  /**
   * Apellido del socio.
   */
  @Column({ length: 100 })
  apellido: string;

  /**
   * Correo electrónico único del socio.
   */
  @Column({ length: 150, unique: true })
  correo: string;

  /**
   * Teléfono de contacto del socio (opcional).
   */
  @Column({ length: 20, nullable: true })
  telefono?: string;

  /**
   * Indica si el socio está activo.
   * Permite desactivar registros sin eliminarlos.
   */
  @Column({ default: true })
  activo: boolean;

  /**
   * Identificador del usuario asociado en el servicio de Autenticación.
   * Es opcional y no tiene llave foránea.
   */
  @Column({ type: 'int', nullable: true })
  usuarioId?: number;

  /**
   * Fecha y hora de creación del registro.
   */
  @CreateDateColumn()
  fechaCreacion: Date;
}