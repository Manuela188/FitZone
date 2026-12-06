import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, Min } from 'class-validator';

export class RegistrarAsistenciaDto {
  @ApiProperty({
    example: 1,
    description: 'ID de la reserva a la que se le registrará la asistencia',
  })
  @IsInt({ message: 'El campo reservaId debe ser un número entero.' })
  @Min(1, { message: 'El campo reservaId debe ser mayor a 0.' })
  reservaId: number;

  @ApiProperty({
    example: 'asistio',
    enum: ['asistio', 'no asistio'],
    description: 'Estado de asistencia del socio: "asistio" o "no asistio"',
  })
  @IsIn(['asistio', 'no asistio'], {
    message: 'El estado debe ser "asistio" o "no asistio".',
  })
  estado: 'asistio' | 'no asistio';
}