import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO encargado de recibir y validar los datos necesarios
 * para crear una nueva clase dentro de FitZone.
 *
 * Define la información de la clase, el entrenador asignado,
 * el horario, el cupo disponible y su estado.
 */
export class CreateClaseDto {

  // Nombre que permite identificar la clase dentro del gimnasio.
  // Es obligatorio y no puede superar los 100 caracteres.
  @ApiProperty({
    example: 'Spinning Matutino',
    description: 'Nombre descriptivo de la clase',
  })
  @IsString({ message: 'El campo nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El campo nombre es obligatorio.' })
  @MaxLength(100, { message: 'El campo nombre no puede superar los 100 caracteres.' })
  nombre: string;

  // Indica el tipo de actividad física que se realizará en la clase,
  // como spinning, yoga o entrenamiento funcional.
  // Este campo es obligatorio y admite máximo 50 caracteres.
  @ApiProperty({
    example: 'spinning',
    description: 'Tipo o modalidad de la clase (spinning, yoga, funcional, etc.)',
  })
  @IsString({ message: 'El campo tipo debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El campo tipo es obligatorio.' })
  @MaxLength(50, { message: 'El campo tipo no puede superar los 50 caracteres.' })
  tipo: string;

  // Identificador del entrenador responsable de dirigir la clase.
  // Debe ser un número entero mayor que cero.
  @ApiProperty({
    example: 1,
    description: 'ID del entrenador asignado a la clase',
  })
  @IsInt({ message: 'El campo entrenadorId debe ser un número entero.' })
  @Min(1, { message: 'El campo entrenadorId debe ser mayor a 0.' })
  entrenadorId: number;

  // Fecha y hora en la que está programado el inicio de la clase.
  // Debe enviarse en un formato de fecha válido, como ISO 8601.
  @ApiProperty({
    example: '2026-12-10T08:00:00Z',
    description: 'Fecha y hora de inicio de la clase en formato ISO 8601',
  })
  @IsDateString({}, { message: 'El campo fechaHoraInicio debe ser una fecha y hora válida en formato ISO.' })
  @IsNotEmpty({ message: 'El campo fechaHoraInicio es obligatorio.' })
  fechaHoraInicio: string;

  // Fecha y hora en la que está prevista la finalización de la clase.
  // También debe cumplir con el formato ISO 8601.
  @ApiProperty({
    example: '2026-12-10T09:00:00Z',
    description: 'Fecha y hora de finalización de la clase en formato ISO 8601',
  })
  @IsDateString({}, { message: 'El campo fechaHoraFin debe ser una fecha y hora válida en formato ISO.' })
  @IsNotEmpty({ message: 'El campo fechaHoraFin es obligatorio.' })
  fechaHoraFin: string;

  // Cantidad máxima de socios que pueden inscribirse en la clase.
  // Debe ser un número entero de al menos una persona.
  @ApiProperty({
    example: 20,
    description: 'Capacidad máxima de socios para la clase',
  })
  @IsInt({ message: 'El campo cupo debe ser un número entero.' })
  @Min(1, { message: 'El campo cupo debe ser al menos 1.' })
  cupo: number;

  // Indica el estado actual de la clase dentro del sistema.
  // Es opcional y solo admite los estados establecidos:
  // programada, cancelada o finalizada.
  @ApiProperty({
    example: 'programada',
    description: 'Estado de la clase (programada, cancelada, finalizada)',
    required: false,
  })
  @IsOptional()
  @IsIn(['programada', 'cancelada', 'finalizada'], {
    message: 'El campo estado debe ser programada, cancelada o finalizada.',
  })
  estado?: string;
}