import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Matches } from 'class-validator';

/**
 * DTO de consulta para el reporte de ingresos agrupados por plan en un rango de fechas.
 */
export class QueryIngresosPorPlanDto {
  /**
   * Fecha inicial del rango en formato YYYY-MM-DD.
   */
  @ApiProperty({
    description: 'Fecha inicial del rango en formato YYYY-MM-DD',
    example: '2026-12-01',
  })
  @IsNotEmpty({ message: 'El parámetro desde es obligatorio.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'El parámetro desde debe tener el formato YYYY-MM-DD.',
  })
  desde: string;

  /**
   * Fecha final del rango en formato YYYY-MM-DD.
   */
  @ApiProperty({
    description: 'Fecha final del rango en formato YYYY-MM-DD',
    example: '2026-12-31',
  })
  @IsNotEmpty({ message: 'El parámetro hasta es obligatorio.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'El parámetro hasta debe tener el formato YYYY-MM-DD.',
  })
  hasta: string;
}
