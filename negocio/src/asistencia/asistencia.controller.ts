import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AsistenciaService } from './asistencia.service';
import { RegistrarAsistenciaDto } from './dto/registrar-asistencia.dto';

/**
 * Controlador encargado de gestionar la asistencia a las clases
 * y consultar los reportes relacionados.
 */
@ApiTags('Asistencia y Reportes')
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
  @ApiOperation({
    summary: 'Registrar asistencia o inasistencia de una reserva',
  })
  @ApiResponse({
    status: 201,
    description: 'Asistencia registrada correctamente.',
  })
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
  @ApiOperation({
    summary: 'Obtener reporte de ocupación y asistencia por clase',
  })
  @ApiResponse({
    status: 200,
    description: 'Reporte de ocupación generado correctamente.',
  })
  obtenerReporteOcupacion() {
    // Solicita al servicio la información del reporte.
    return this.asistenciaService.reporteOcupacion();
  }

  /**
   * Consulta la lista de asistentes y el resumen de asistencia de una clase.
   * Recibe el identificador de la clase desde la URL.
   */
  @Get('clase/:claseId')
  @ApiOperation({
    summary: 'Consultar el listado y resumen de asistencia de una clase',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de asistencia de la clase.',
  })
  @ApiResponse({ status: 404, description: 'Clase no encontrada.' })
  consultarPorClase(@Param('claseId', ParseIntPipe) claseId: number) {
    // Convierte el identificador a número entero y consulta la asistencia.
    return this.asistenciaService.consultarPorClase(claseId);
  }
}