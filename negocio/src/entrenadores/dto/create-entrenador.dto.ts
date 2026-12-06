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

export class CreateEntrenadorDto {
  @ApiProperty({
    example: 2,
    description: 'Id del usuario registrado en el servicio de Auth con rol ENTRENADOR',
  })
  @IsInt({ message: 'El campo usuarioId debe ser un número entero' })
  @Min(1, { message: 'El campo usuarioId debe ser mayor a 0' })
  usuarioId: number;

  @ApiProperty({
    example: 'Maria Antonia Arroyave',
    description: 'Nombre completo del entrenador',
  })
  @IsString({ message: 'El campo nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El campo nombre es obligatorio' })
  @MaxLength(100, { message: 'El campo nombre no puede superar los 100 caracteres' })
  nombre: string;

  @ApiProperty({
    example: 'Spinning y Funcional',
    description: 'Especialidad deportiva del entrenador',
  })
  @IsString({ message: 'El campo especialidad debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El campo especialidad es obligatorio' })
  @MaxLength(100, { message: 'El campo especialidad no puede superar los 100 caracteres' })
  especialidad: string;

  @ApiProperty({
    example: 'maria.arroyave@fitzone.com',
    description: 'Correo electrónico único del entrenador',
  })
  @IsEmail({}, { message: 'El campo correo debe tener un formato de correo válido' })
  @IsNotEmpty({ message: 'El campo correo es obligatorio' })
  @MaxLength(120, { message: 'El campo correo no puede superar los 120 caracteres' })
  correo: string;

  @ApiProperty({
    example: true,
    description: 'Estado del entrenador (por defecto true)',
    required: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser un valor booleano (true o false)' })
  activo?: boolean;
}