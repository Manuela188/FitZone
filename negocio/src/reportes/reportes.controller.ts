import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Rol } from '../auth/roles/rol.enum';
import { QueryIngresosPorPlanDto } from './dto/query-ingresos-por-plan.dto';
import { ReportesService } from './reportes.service';

/**
 * Controlador REST de reportes de membresías e ingresos bajo `/reportes`.
 * Protegido con JWT y restringido a rol ADMIN para evitar exposición de datos sensibles/financieros.
 */
@ApiTags('Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  /**
   * Obtiene las membresías vigentes próximas a vencer en los siguientes 7 días.
   * Restringido al rol ADMIN.
   */
  @Get('membresias-por-vencer')
  @Roles(Rol.ADMIN)
  @ApiOperation({
    summary: 'Membresías vigentes que vencen en los próximos 7 días (Solo ADMIN)',
  })
  @ApiResponse({
    status: 200,
    description:
      'Listado de membresías por vencer ordenado por fecha de vencimiento más cercana.',
  })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  obtenerMembresiasPorVencer() {
    return this.reportesService.obtenerMembresiasPorVencer();
  }

  /**
   * Calcula los ingresos totales y la cantidad de membresías por plan en el rango `desde`..`hasta`.
   * Restringido al rol ADMIN.
   */
  @Get('ingresos-por-plan')
  @Roles(Rol.ADMIN)
  @ApiOperation({
    summary: 'Ingresos y cantidad de membresías por plan en un rango de fechas (Solo ADMIN)',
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
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  obtenerIngresosPorPlan(@Query() query: QueryIngresosPorPlanDto) {
    return this.reportesService.obtenerIngresosPorPlan(query);
  }
}