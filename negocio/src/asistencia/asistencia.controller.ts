import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Rol } from '../auth/roles/rol.enum';
import { AsistenciaService } from './asistencia.service';
import { RegistrarAsistenciaDto } from './dto/registrar-asistencia.dto';

/**
 * Controlador encargado de gestionar la asistencia a las clases
 * y consultar los reportes relacionados.
 */
@ApiTags('Asistencia y Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('asistencia')
// Valida los datos recibidos y rechaza aquellos que no estén definidos en el DTO.
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
export class AsistenciaController {
  // Servicio que contiene la lógica para registrar y consultar asistencias.
  constructor(private readonly asistenciaService: AsistenciaService) {}

  /**
   * Registra la asistencia o inasistencia de una reserva.
   * Recibe los datos necesarios en el cuerpo de la petición.
   */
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
  registrar(@Body() dto: RegistrarAsistenciaDto) {
    // Envía los datos al servicio para realizar el registro.
    return this.asistenciaService.registrarAsistencia(dto);
  }

  /**
   * Consulta un reporte que muestra la ocupación y asistencia de las clases.
   */
  @Get('reporte/ocupacion')
  @Roles(Rol.ADMIN)
  @ApiOperation({
    summary: 'Obtener reporte de ocupación y asistencia por clase (Solo ADMIN)',
  })
  @ApiResponse({
    status: 200,
    description: 'Reporte de ocupación generado correctamente.',
  })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  obtenerReporteOcupacion() {
    // Solicita al servicio la información del reporte.
    return this.asistenciaService.reporteOcupacion();
  }

  /**
   * Consulta la lista de asistentes y el resumen de asistencia de una clase.
   * Recibe el identificador de la clase desde la URL.
   */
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
    // Convierte el identificador a número entero y consulta la asistencia.
    return this.asistenciaService.consultarPorClase(claseId);
  }
}