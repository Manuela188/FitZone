import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

/**
 * DTO utilizado para validar y tipar los datos de entrada al crear un socio.
 */
export class CreateSocioDto {
  /**
   * Documento de identidad del socio: texto obligatorio, sin espacios vacíos y de máximo 20 caracteres.
   */
  @ApiProperty({
    description: 'Documento de identidad del socio',
    example: '1053849201',
    maxLength: 20,
  })
  @IsString({ message: 'El campo documento debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El campo documento no puede estar vacío.' })
  @MaxLength(20, { message: 'El campo documento no puede superar los 20 caracteres.' })
  documento: string;

  /**
   * Nombre del socio: texto obligatorio, sin espacios vacíos y de máximo 100 caracteres.
   */
  @ApiProperty({
    description: 'Nombre del socio',
    example: 'Carlos',
    maxLength: 100,
  })
  @IsString({ message: 'El campo nombre debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El campo nombre no puede estar vacío.' })
  @MaxLength(100, { message: 'El campo nombre no puede superar los 100 caracteres.' })
  nombre: string;

  /**
   * Apellido del socio: texto obligatorio, sin espacios vacíos y de máximo 100 caracteres.
   */
  @ApiProperty({
    description: 'Apellido del socio',
    example: 'Pérez',
    maxLength: 100,
  })
  @IsString({ message: 'El campo apellido debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El campo apellido no puede estar vacío.' })
  @MaxLength(100, { message: 'El campo apellido no puede superar los 100 caracteres.' })
  apellido: string;

  /**
   * Correo electrónico del socio: formato de correo válido y de máximo 150 caracteres.
   */
  @ApiProperty({
    description: 'Correo electrónico del socio',
    example: 'carlos.perez@fitzone.com',
    maxLength: 150,
  })
  @IsEmail({}, { message: 'El campo correo debe tener un formato de correo electrónico válido.' })
  @MaxLength(150, { message: 'El campo correo no puede superar los 150 caracteres.' })
  correo: string;

  /**
   * Teléfono del socio: opcional y, si se envía, texto de máximo 20 caracteres.
   */
  @ApiPropertyOptional({
    description: 'Teléfono de contacto del socio',
    example: '3001234567',
    maxLength: 20,
  })
  @IsOptional()
  @IsString({ message: 'El campo telefono debe ser una cadena de texto.' })
  @MaxLength(20, { message: 'El campo telefono no puede superar los 20 caracteres.' })
  telefono?: string;

  /**
   * Identificador del usuario en Auth: opcional y, si se envía, número entero positivo.
   */
  @ApiPropertyOptional({
    description: 'Identificador del usuario asociado en el servicio de Auth',
    example: 10,
    minimum: 1,
  })
  @IsOptional()
  @IsInt({ message: 'El campo usuarioId debe ser un número entero.' })
  @IsPositive({ message: 'El campo usuarioId debe ser un número entero positivo.' })
  usuarioId?: number;
}