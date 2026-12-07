import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CrearEventoDto } from './dto/crear-evento.dto';
import { EventoAuditoria } from './entities/evento.entity';

@Injectable()
export class EventosService {
  constructor(
    @InjectRepository(EventoAuditoria)
    private readonly repositorio: Repository<EventoAuditoria>,
  ) {}

  // Guarda un evento que llegó del Gateway
  crear(dto: CrearEventoDto): Promise<EventoAuditoria> {
    const evento = this.repositorio.create({
      ...dto,
      usuarioId: dto.usuarioId ?? null,
      rol: dto.rol ?? null,
      fecha: new Date(dto.fecha),
    });
    return this.repositorio.save(evento);
  }

  // Devuelve los 100 eventos más recientes
  listar(): Promise<EventoAuditoria[]> {
    return this.repositorio.find({ order: { fecha: 'DESC' }, take: 100 });
  }
}