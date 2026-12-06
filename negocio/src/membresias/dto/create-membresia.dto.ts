import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  Matches,
  Min,
} from 'class-validator';

/**
 * DTO de entrada para registrar la compra de una membresía.
 */
export class CreateMembresiaDto {
  /**
   * ID del socio que adquiere la membresía.
   */
  @ApiProperty({
    description: 'ID del socio existente y activo',
    example: 1,
    minimum: 1,
  })
  @IsInt({ message: 'El campo socioId debe ser un número entero.' })
  @Min(1, { message: 'El campo socioId debe ser mayor que cero.' })
  @IsNotEmpty({ message: 'El campo socioId es obligatorio.' })
  socioId: number;

  /**
   * ID del plan a contratar.
   */
  @ApiProperty({
    description: 'ID del plan existente y activo',
    example: 1,
    minimum: 1,
  })
  @IsInt({ message: 'El campo planId debe ser un número entero.' })
  @Min(1, { message: 'El campo planId debe ser mayor que cero.' })
  @IsNotEmpty({ message: 'El campo planId es obligatorio.' })
  planId: number;

  /**
   * Fecha de inicio opcional en formato YYYY-MM-DD; si no se envía, se toma hoy en hora de Colombia.
   */
  @ApiPropertyOptional({
    description: 'Fecha de inicio en formato YYYY-MM-DD (por defecto hoy en Colombia)',
    example: '2026-12-06',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'El campo fechaInicio debe tener el formato YYYY-MM-DD.',
  })
  fechaInicio?: string;
}
