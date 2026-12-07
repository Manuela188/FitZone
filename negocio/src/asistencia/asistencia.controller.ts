import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Rol } from '../auth/roles/rol.enum';
import { AsistenciaService } from './asistencia.service';
import { RegistrarAsistenciaDto } from './dto/registrar-asistencia.dto';

@ApiTags('Asistencia y Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('asistencia')
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
export class AsistenciaController {
  constructor(private readonly asistenciaService: AsistenciaService) {}

  @Post()
  @Roles(Rol.ADMIN, Rol.ENTRENADOR)
  @ApiOperation({
    summary: 'Registrar asistencia o inasistencia de una reserva (ADMIN o ENTRENADOR)',
  })
  @ApiResponse({
    status: 201,
    description: 'Asistencia registrada correctamente.',
  })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Reserva o clase no encontrada.' })
  @ApiResponse({
    status: 409,
    description: 'La reserva está cancelada o ya tiene asistencia registrada.',
  })
  registrar(@Body() dto: RegistrarAsistenciaDto, @Req() req: any) {
    return this.asistenciaService.registrarAsistencia(dto, req.user);
  }

  @Get('reporte/ocupacion')
  @Roles(Rol.ADMIN)
  @ApiOperation({
    summary: 'Obtener reporte de ocupación y asistencia por clase y entrenador (Solo ADMIN)',
  })
  @ApiQuery({ name: 'desde', required: false, example: '2026-12-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-12-31' })
  @ApiResponse({
    status: 200,
    description: 'Reporte de ocupación generado correctamente.',
  })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  obtenerReporteOcupacion(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.asistenciaService.reporteOcupacion({ desde, hasta });
  }

  @Get('clase/:claseId')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR)
  @ApiOperation({
    summary: 'Consultar el listado y resumen de asistencia de una clase (ADMIN o ENTRENADOR)',
  })
  @ApiParam({ name: 'claseId', description: 'ID numérico de la clase' })
  @ApiResponse({
    status: 200,
    description: 'Listado de asistencia de la clase.',
  })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Clase no encontrada.' })
  consultarPorClase(@Param('claseId', ParseIntPipe) claseId: number) {
    return this.asistenciaService.consultarPorClase(claseId);
  }
}