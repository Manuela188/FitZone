import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from '../reservas/entities/reserva.entity';
import { Clase } from '../clases/entities/clase.entity';
import { RegistrarAsistenciaDto } from './dto/registrar-asistencia.dto';

/**
 * Servicio encargado de registrar la asistencia de los socios
 * y generar consultas y reportes sobre las clases.
 */
@Injectable()
export class AsistenciaService {
  // Repositorios utilizados para consultar y actualizar reservas y clases.
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    @InjectRepository(Clase)
    private readonly claseRepository: Repository<Clase>,
  ) {}

  /**
   * Registra si un socio asistió o no a una clase.
   * Antes de guardar, verifica que la reserva y la clase sean válidas.
   */
  async registrarAsistencia(dto: RegistrarAsistenciaDto): Promise<Reserva> {
    // Busca la reserva que se desea actualizar.
    const reserva = await this.reservaRepository.findOne({
      where: { id: dto.reservaId },
    });

    // Verifica que la reserva exista.
    if (!reserva) {
      throw new NotFoundException(
        `No existe una reserva con el id ${dto.reservaId}.`,
      );
    }

    // No permite registrar asistencia en una reserva cancelada.
    if (reserva.estado === 'cancelada') {
      throw new ConflictException(
        'No se puede registrar asistencia sobre una reserva cancelada.',
      );
    }

    // Evita registrar la asistencia más de una vez.
    if (reserva.estado !== 'reservada') {
      throw new ConflictException(
        `La asistencia de esta reserva ya fue registrada con estado "${reserva.estado}".`,
      );
    }

    // Busca la clase relacionada con la reserva.
    const clase = await this.claseRepository.findOne({
      where: { id: reserva.claseId },
    });

    // Verifica que la clase exista.
    if (!clase) {
      throw new NotFoundException(
        `No existe la clase asociada con id ${reserva.claseId}.`,
      );
    }

    // No permite registrar asistencia si la clase fue cancelada.
    if (clase.estado === 'cancelada') {
      throw new ConflictException(
        'No se puede registrar asistencia en una clase que fue cancelada.',
      );
    }

    // Actualiza el estado de la reserva según los datos recibidos.
    reserva.estado = dto.estado;

    // Guarda los cambios en la base de datos.
    return await this.reservaRepository.save(reserva);
  }

  /**
   * Consulta las reservas de una clase y muestra un resumen
   * de cuántos socios asistieron, no asistieron o siguen pendientes.
   */
  async consultarPorClase(claseId: number) {
    // Busca la clase por su identificador.
    const clase = await this.claseRepository.findOne({
      where: { id: claseId },
    });

    // Si la clase no existe, devuelve un error.
    if (!clase) {
      throw new NotFoundException(
        `No existe una clase con el id ${claseId}.`,
      );
    }

    // Obtiene todas las reservas asociadas a la clase, ordenadas por ID.
    const reservas = await this.reservaRepository.find({
      where: { claseId },
      order: { id: 'ASC' },
    });

    // Cuenta las reservas según el estado de cada socio.
    const asistieron = reservas.filter((r) => r.estado === 'asistio').length;
    const noAsistieron = reservas.filter(
      (r) => r.estado === 'no asistio',
    ).length;
    const pendientes = reservas.filter((r) => r.estado === 'reservada').length;
    const canceladas = reservas.filter((r) => r.estado === 'cancelada').length;

    // Devuelve la información de la clase, el resumen y las reservas.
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

  /**
   * Genera un reporte de ocupación para todas las clases registradas.
   * Incluye los cupos ocupados, disponibles y el porcentaje de ocupación.
   */
  async reporteOcupacion() {
    // Obtiene las clases ordenadas por fecha y hora de inicio.
    const clases = await this.claseRepository.find({
      order: { fechaHoraInicio: 'ASC' },
    });

    // Calcula la información de ocupación de cada clase.
    const reporte = await Promise.all(
      clases.map(async (clase) => {
        // Consulta las reservas correspondientes a la clase actual.
        const reservas = await this.reservaRepository.find({
          where: { claseId: clase.id },
        });

        // Cuenta los cupos ocupados por reservas activas o socios que asistieron.
        const cuposOcupados = reservas.filter(
          (r) => r.estado === 'reservada' || r.estado === 'asistio',
        ).length;

        // Cuenta únicamente las reservas en las que el socio asistió.
        const totalAsistencias = reservas.filter(
          (r) => r.estado === 'asistio',
        ).length;

        // Calcula los cupos disponibles, evitando que el resultado sea negativo.
        const cuposDisponibles = Math.max(0, clase.cupo - cuposOcupados);

        // Calcula el porcentaje de ocupación de la clase.
        // Si el cupo total es cero, el porcentaje será cero para evitar una división inválida.
        const porcentajeOcupacion =
          clase.cupo > 0
            ? Number(((cuposOcupados / clase.cupo) * 100).toFixed(2))
            : 0;

        // Organiza los datos que se mostrarán en el reporte.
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

    // Devuelve el reporte completo de todas las clases.
    return reporte;
  }
}