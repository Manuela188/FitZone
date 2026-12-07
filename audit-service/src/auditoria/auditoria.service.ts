import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EventoAuditoria } from './entities/evento-auditoria.entity.js';
import { CrearEventoAuditoriaDto } from './dto/crear-evento-auditoria/crear-evento-auditoria.js';

@Injectable()
export class AuditoriaService {
  constructor(
    @InjectRepository(EventoAuditoria)
    private readonly auditoriaRepository: Repository<EventoAuditoria>,
  ) {}

  async registrar(dto: CrearEventoAuditoriaDto): Promise<EventoAuditoria> {
    const evento = this.auditoriaRepository.create({
      ...dto,
      fecha: new Date(dto.fecha),
    });

    return await this.auditoriaRepository.save(evento);
  }
}
