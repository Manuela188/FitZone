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

  // Guarda un evento que llegÃ³ del Gateway
  crear(dto: CrearEventoDto): Promise<EventoAuditoria> {
    const evento = this.repositorio.create({
      ...dto,
      usuarioId: dto.usuarioId ?? null,
      rol: dto.rol ?? null,
      fecha: new Date(dto.fecha),
    });
    return this.repositorio.save(evento);
  }

  // Devuelve los 100 eventos mÃ¡s recientes
  listar(filtros: {
    usuarioId?: string;
    servicioOrigen?: string;
    tipoAccion?: string;
    
    entidad?: string;
    entidadId?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): Promise<EventoAuditoria[]> {
    const consulta = this.repositorio.createQueryBuilder('evento');

    if (filtros.usuarioId) {
      consulta.andWhere('evento.usuarioId = :usuarioId', {
        usuarioId: filtros.usuarioId,
      });
    }

    if (filtros.servicioOrigen) {
      consulta.andWhere('evento.servicioOrigen = :servicioOrigen', {
        servicioOrigen: filtros.servicioOrigen,
      });
    }

    if (filtros.tipoAccion) {
      consulta.andWhere('evento.tipoAccion = :tipoAccion', {
        tipoAccion: filtros.tipoAccion,
      });
    }

    if (filtros.entidad) {
      consulta.andWhere('evento.entidad = :entidad', {
        entidad: filtros.entidad,
      });
    }

    if (filtros.entidadId) {
      consulta.andWhere('evento.entidadId = :entidadId', {
        entidadId: filtros.entidadId,
      });
    }

    if (filtros.fechaInicio) {
      consulta.andWhere('evento.fecha >= :fechaInicio', {
        fechaInicio: new Date(filtros.fechaInicio),
      });
    }

    if (filtros.fechaFin) {
      consulta.andWhere('evento.fecha < :fechaFin', {
        fechaFin: new Date(filtros.fechaFin + 'T23:59:59.999'),
      });
    }

    return consulta
      .orderBy('evento.fecha', 'DESC')
      .take(100)
      .getMany();
  }
  historial(entidad: string, entidadId: string): Promise<EventoAuditoria[]> {
    return this.repositorio.find({
      where: { entidad, entidadId },
      order: { fecha: 'DESC' },
    });
  }
}



