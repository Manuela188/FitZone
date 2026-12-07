import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from '../reservas/entities/reserva.entity';
import { Clase } from '../clases/entities/clase.entity';
import { AuditService } from '../audit/audit.service';
import { RegistrarAsistenciaDto } from './dto/registrar-asistencia.dto';

@Injectable()
export class AsistenciaService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    @InjectRepository(Clase)
    private readonly claseRepository: Repository<Clase>,
    private readonly auditService: AuditService,
  ) {}

  async registrarAsistencia(
    dto: RegistrarAsistenciaDto,
    usuario?: any,
  ): Promise<Reserva> {
    const reserva = await this.reservaRepository.findOne({
      where: { id: dto.reservaId },
    });

    if (!reserva) {
      throw new NotFoundException(
        `No existe una reserva con el id ${dto.reservaId}.`,
      );
    }

    if (reserva.estado === 'cancelada') {
      throw new ConflictException(
        'No se puede registrar asistencia sobre una reserva cancelada.',
      );
    }

    if (reserva.estado !== 'reservada') {
      throw new ConflictException(
        `La asistencia de esta reserva ya fue registrada con estado "${reserva.estado}".`,
      );
    }

    const clase = await this.claseRepository.findOne({
      where: { id: reserva.claseId },
    });

    if (!clase) {
      throw new NotFoundException(
        `No existe la clase asociada con id ${reserva.claseId}.`,
      );
    }

    if (clase.estado === 'cancelada') {
      throw new ConflictException(
        'No se puede registrar asistencia en una clase que fue cancelada.',
      );
    }

    const estadoAnterior = { ...reserva };

    reserva.estado = dto.estado;
    const reservaActualizada = await this.reservaRepository.save(reserva);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'REGISTRAR_ASISTENCIA',
      metodo: 'POST',
      ruta: '/api/fitzone/asistencia',
      codigoRespuesta: 201,
      entidad: 'asistencia',
      entidadId: reservaActualizada.id,
      estadoAnterior,
      estadoNuevo: { ...reservaActualizada },
    });

    return reservaActualizada;
  }

  async consultarPorClase(claseId: number) {
    const clase = await this.claseRepository.findOne({
      where: { id: claseId },
    });

    if (!clase) {
      throw new NotFoundException(
        `No existe una clase con el id ${claseId}.`,
      );
    }

    const reservas: Reserva[] = await this.reservaRepository.find({
      where: { claseId },
      order: { id: 'ASC' },
    });

    const asistieron = reservas.filter(
      (r: Reserva) => r.estado === 'asistio',
    ).length;
    const noAsistieron = reservas.filter(
      (r: Reserva) => r.estado === 'no asistio',
    ).length;
    const pendientes = reservas.filter(
      (r: Reserva) => r.estado === 'reservada',
    ).length;
    const canceladas = reservas.filter(
      (r: Reserva) => r.estado === 'cancelada',
    ).length;

    return {
      claseId: clase.id,
      nombreClase: clase.nombre,
      fechaHoraInicio: clase.fechaHoraInicio,
      resumen: {
        asistieron,
        noAsistieron,
        pendientes,
        canceladas,
      },
      registros: reservas,
    };
  }

  async reporteOcupacion(filtros?: { desde?: string; hasta?: string }) {
    const query = this.claseRepository
      .createQueryBuilder('clase')
      .orderBy('clase.fechaHoraInicio', 'ASC');

    if (filtros?.desde) {
      query.andWhere('clase.fechaHoraInicio >= :desde', {
        desde: new Date(`${filtros.desde}T00:00:00`),
      });
    }

    if (filtros?.hasta) {
      query.andWhere('clase.fechaHoraInicio <= :hasta', {
        hasta: new Date(`${filtros.hasta}T23:59:59`),
      });
    }

    const clases: Clase[] = await query.getMany();

    const porClase = await Promise.all(
      clases.map(async (clase: Clase) => {
        const reservas: Reserva[] = await this.reservaRepository.find({
          where: { claseId: clase.id },
        });

        const cuposOcupados = reservas.filter(
          (r: Reserva) => r.estado === 'reservada' || r.estado === 'asistio',
        ).length;

        const totalAsistencias = reservas.filter(
          (r: Reserva) => r.estado === 'asistio',
        ).length;

        const cuposDisponibles = Math.max(0, clase.cupo - cuposOcupados);

        const porcentajeOcupacion =
          clase.cupo > 0
            ? Number(((cuposOcupados / clase.cupo) * 100).toFixed(2))
            : 0;

        return {
          claseId: clase.id,
          nombre: clase.nombre,
          tipo: clase.tipo,
          entrenadorId: clase.entrenadorId,
          fechaHoraInicio: clase.fechaHoraInicio,
          fechaHoraFin: clase.fechaHoraFin,
          estado: clase.estado,
          cupoTotal: clase.cupo,
          cuposOcupados,
          cuposDisponibles,
          totalAsistencias,
          porcentajeOcupacion,
        };
      }),
    );

    const mapaEntrenadores = new Map<
      number,
      {
        entrenadorId: number;
        totalClases: number;
        cupoTotal: number;
        cuposOcupados: number;
        totalAsistencias: number;
      }
    >();

    for (const item of porClase) {
      const actual = mapaEntrenadores.get(item.entrenadorId) ?? {
        entrenadorId: item.entrenadorId,
        totalClases: 0,
        cupoTotal: 0,
        cuposOcupados: 0,
        totalAsistencias: 0,
      };

      actual.totalClases += 1;
      actual.cupoTotal += item.cupoTotal;
      actual.cuposOcupados += item.cuposOcupados;
      actual.totalAsistencias += item.totalAsistencias;

      mapaEntrenadores.set(item.entrenadorId, actual);
    }

    const porEntrenador = Array.from(mapaEntrenadores.values()).map((ent) => ({
      ...ent,
      cuposDisponibles: Math.max(0, ent.cupoTotal - ent.cuposOcupados),
      porcentajeOcupacion:
        ent.cupoTotal > 0
          ? Number(((ent.cuposOcupados / ent.cupoTotal) * 100).toFixed(2))
          : 0,
    }));

    return {
      filtros: {
        desde: filtros?.desde ?? null,
        hasta: filtros?.hasta ?? null,
      },
      porClase,
      porEntrenador,
    };
  }
}