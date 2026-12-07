import { Body, Controller, Get, Post, Query, Param } from '@nestjs/common';
import { CrearEventoDto } from './dto/crear-evento.dto';
import { EventosService } from './eventos.service';

@Controller()
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  // Ruta interna: la usa el Gateway para enviar eventos (no sale por /api)
  @Post('interno/eventos')
  crear(@Body() dto: CrearEventoDto) {
    return this.eventosService.crear(dto);
  }

  // Consulta: llega por el Gateway como /api/audit/eventos
  @Get('audit/eventos')
  listar(
    @Query('usuarioId') usuarioId?: string,
    @Query('servicioOrigen') servicioOrigen?: string,
    @Query('tipoAccion') tipoAccion?: string,
    @Query('entidad') entidad?: string,
    @Query('entidadId') entidadId?: string,
    @Query('fechaInicio') fechaInicio?: string,
    @Query('fechaFin') fechaFin?: string,
  ) {
    return this.eventosService.listar({
      usuarioId,
      servicioOrigen,
      tipoAccion,
      entidad,
      entidadId,
      fechaInicio,
      fechaFin,
    });
  }
  @Get('audit/eventos/registro/:entidad/:entidadId')
  historial(
    @Param('entidad') entidad: string,
    @Param('entidadId') entidadId: string,
  ) {
    return this.eventosService.historial(entidad, entidadId);
  }
}
