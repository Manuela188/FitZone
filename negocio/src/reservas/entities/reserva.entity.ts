import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('reservas')
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  socioId: number;

  @Column({ type: 'int' })
  claseId: number;

  @Column({ type: 'varchar', length: 30, default: 'reservada' })
  estado: string;

  @CreateDateColumn()
  fechaReserva: Date;

  @Column({ type: 'datetime', nullable: true })
  fechaCancelacion: Date | null;
}