import { Body, Controller, Get, Post } from '@nestjs/common';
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
  listar() {
    return this.eventosService.listar();
  }
}