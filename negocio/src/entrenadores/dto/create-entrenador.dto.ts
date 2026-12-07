import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO encargado de recibir y validar los datos necesarios
 * para registrar un nuevo entrenador en FitZone.
 *
 * Se utilizan decoradores para comprobar que la información
 * enviada cumpla con los requisitos establecidos.
 */
export class CreateEntrenadorDto {

  // Identificador del usuario asociado al entrenador.
  // Debe corresponder a un usuario registrado en el servicio de Auth
  // que tenga asignado el rol de entrenador.
  @ApiProperty({
    example: 2,
    description: 'Id del usuario registrado en el servicio de Auth con rol ENTRENADOR',
  })
  @IsInt({ message: 'El campo usuarioId debe ser un número entero' })
  @Min(1, { message: 'El campo usuarioId debe ser mayor a 0' })
  usuarioId: number;

  // Nombre completo de la persona que se registra como entrenador.
  // Es obligatorio, debe ser texto y no puede superar los 100 caracteres.
  @ApiProperty({
    example: 'Maria Antonia Arroyave',
    description: 'Nombre completo del entrenador',
  })
  @IsString({ message: 'El campo nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El campo nombre es obligatorio' })
  @MaxLength(100, { message: 'El campo nombre no puede superar los 100 caracteres' })
  nombre: string;

  // Especialidad deportiva del entrenador, como spinning o entrenamiento funcional.
  // Este campo es obligatorio y admite máximo 100 caracteres.
  @ApiProperty({
    example: 'Spinning y Funcional',
    description: 'Especialidad deportiva del entrenador',
  })
  @IsString({ message: 'El campo especialidad debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El campo especialidad es obligatorio' })
  @MaxLength(100, { message: 'El campo especialidad no puede superar los 100 caracteres' })
  especialidad: string;

  // Correo electrónico de contacto del entrenador.
  // Debe tener un formato válido y no superar los 120 caracteres.
  @ApiProperty({
    example: 'maria.arroyave@fitzone.com',
    description: 'Correo electrónico único del entrenador',
  })
  @IsEmail({}, { message: 'El campo correo debe tener un formato de correo válido' })
  @IsNotEmpty({ message: 'El campo correo es obligatorio' })
  @MaxLength(120, { message: 'El campo correo no puede superar los 120 caracteres' })
  correo: string;

   // Indica si el entrenador se encuentra activo dentro del sistema.
  // Es opcional, por lo que puede omitirse al momento de registrarlo.
  @ApiProperty({
    example: true,
    description: 'Estado del entrenador (por defecto true)',
    required: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser un valor booleano (true o false)' })
  activo?: boolean;
}