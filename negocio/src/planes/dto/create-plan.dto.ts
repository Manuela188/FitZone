import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { TIPOS_PLAN } from '../entities/plan.entity';

/**
 * DTO de entrada para validar y documentar la creación de un plan.
 */
export class CreatePlanDto {
  /**
   * Nombre del plan: obligatorio, texto y hasta 100 caracteres.
   */
  @ApiProperty({
    description: 'Nombre único del plan',
    example: 'Plan Mensual Full',
    maxLength: 100,
  })
  @IsString({ message: 'El campo nombre debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El campo nombre no puede estar vacío.' })
  @MaxLength(100, { message: 'El campo nombre no puede superar los 100 caracteres.' })
  nombre: string;

  /**
   * Tipo del plan: debe pertenecer a TIPOS_PLAN (mensual, trimestral o anual).
   */
  @ApiProperty({
    description: 'Tipo de plan permitido',
    enum: TIPOS_PLAN,
    example: 'mensual',
  })
  @IsString({ message: 'El campo tipo debe ser una cadena de texto.' })
  @IsIn(TIPOS_PLAN, {
    message: 'El campo tipo debe ser uno de los valores permitidos: mensual, trimestral o anual.',
  })
  tipo: string;

  /**
   * Precio del plan: número con máximo 2 decimales y mayor que cero.
   */
  @ApiProperty({
    description: 'Precio del plan mayor que cero (hasta 2 decimales)',
    example: 85000,
    minimum: 0.01,
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El campo precio debe ser un número con máximo 2 decimales.' },
  )
  @Min(0.01, { message: 'El campo precio debe ser mayor que cero.' })
  precio: number;

  /**
   * Duración en días del plan: entero mayor que cero.
   */
  @ApiProperty({
    description: 'Duración del plan en días (mayor que cero)',
    example: 30,
    minimum: 1,
  })
  @IsInt({ message: 'El campo duracionDias debe ser un número entero.' })
  @Min(1, { message: 'El campo duracionDias debe ser mayor que cero.' })
  duracionDias: number;

  /**
   * Cantidad de clases semanales: entero mayor que cero.
   */
  @ApiProperty({
    description: 'Cantidad de clases semanales permitidas (mayor que cero)',
    example: 5,
    minimum: 1,
  })
  @IsInt({ message: 'El campo clasesSemanales debe ser un número entero.' })
  @Min(1, { message: 'El campo clasesSemanales debe ser mayor que cero.' })
  clasesSemanales: number;
}