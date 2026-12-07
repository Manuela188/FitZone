import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { AuditoriaService } from './auditoria.service.js';
import { CrearEventoAuditoriaDto } from './dto/crear-evento-auditoria/crear-evento-auditoria.js';

@Controller('interno')
export class AuditoriaController {
  constructor(private readonly auditoriaService: AuditoriaService) {}

  @Post('eventos')
  @HttpCode(HttpStatus.CREATED)
  async registrar(@Body() dto: CrearEventoAuditoriaDto) {
    return await this.auditoriaService.registrar(dto);
  }
}
