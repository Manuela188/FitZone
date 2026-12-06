import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { QueryIngresosPorPlanDto } from './dto/query-ingresos-por-plan.dto';
import { ReportesService } from './reportes.service';

/**
 * Controlador REST de solo lectura para reportes de membresías.
 */
@ApiTags('Reportes')
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  /**
   * Lista membresías vigentes que vencen entre hoy y los próximos 7 días.
   */
  @Get('membresias-por-vencer')
  @ApiOperation({
    summary: 'Membresías vigentes que vencen en los próximos 7 días',
  })
  @ApiResponse({
    status: 200,
    description:
      'Listado de membresías por vencer ordenado por fecha de vencimiento más cercana.',
  })
  obtenerMembresiasPorVencer() {
    return this.reportesService.obtenerMembresiasPorVencer();
  }

  /**
   * Calcula ingresos totales y cantidad de membresías por plan en un rango de fechas.
   */
  @Get('ingresos-por-plan')
  @ApiOperation({
    summary: 'Ingresos y cantidad de membresías por plan en un rango de fechas',
  })
  @ApiQuery({
    name: 'desde',
    required: true,
    example: '2026-12-01',
    description: 'Fecha inicial en formato YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'hasta',
    required: true,
    example: '2026-12-31',
    description: 'Fecha final en formato YYYY-MM-DD',
  })
  @ApiResponse({
    status: 200,
    description: 'Reporte de ingresos por plan ordenado de mayor a menor ingreso.',
  })
  @ApiResponse({
    status: 400,
    description: 'Fechas faltantes, formato inválido o desde mayor que hasta.',
  })
  obtenerIngresosPorPlan(@Query() query: QueryIngresosPorPlanDto) {
    return this.reportesService.obtenerIngresosPorPlan(query);
  }
}
