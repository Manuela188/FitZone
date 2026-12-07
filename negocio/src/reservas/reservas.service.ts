import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from './entities/reserva.entity';
import { Clase } from '../clases/entities/clase.entity';
import { Socio } from '../socios/entities/socio.entity';
import { Plan } from '../planes/entities/plan.entity';
import { Membresia } from '../membresias/entities/membresia.entity';
import { AuditService } from '../audit/audit.service';
import { CreateReservaDto } from './dto/create-reserva.dto';

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepo: Repository<Reserva>,
    @InjectRepository(Clase)
    private readonly claseRepo: Repository<Clase>,
    @InjectRepository(Socio)
    private readonly socioRepo: Repository<Socio>,
    @InjectRepository(Plan)
    private readonly planRepo: Repository<Plan>,
    @InjectRepository(Membresia)
    private readonly membresiaRepo: Repository<Membresia>,
    private readonly auditService: AuditService,
  ) {}

  async create(createDto: CreateReservaDto, usuario?: any): Promise<Reserva> {
    const { socioId, claseId } = createDto;

    const socio = await this.socioRepo.findOneBy({ id: socioId });
    if (!socio) {
      throw new NotFoundException(`El socio con id ${socioId} no fue encontrado.`);
    }
    if (!socio.activo) {
      throw new ConflictException(
        `El socio con id ${socioId} está inactivo y no puede realizar reservas.`,
      );
    }

    const clase = await this.claseRepo.findOneBy({ id: claseId });
    if (!clase) {
      throw new NotFoundException(`La clase con id ${claseId} no fue encontrada.`);
    }
    if (clase.estado !== 'programada') {
      throw new ConflictException(
        `La clase con id ${claseId} no está disponible para reservas (estado: ${clase.estado}).`,
      );
    }

    const inicioClase = new Date(clase.fechaHoraInicio);
    const finClase = new Date(clase.fechaHoraFin);

    const reservaDuplicada = await this.reservaRepo.findOne({
      where: { socioId, claseId, estado: 'reservada' },
    });
    if (reservaDuplicada) {
      throw new ConflictException(
        `El socio con id ${socioId} ya tiene una reserva activa en la clase ${claseId}.`,
      );
    }

    const fechaClaseSoloDia = inicioClase.toISOString().slice(0, 10);
    const membresia = await this.membresiaRepo
      .createQueryBuilder('m')
      .where('m.socioId = :socioId', { socioId })
      .andWhere('m.estado = :estado', { estado: 'vigente' })
      .andWhere('m.fechaInicio <= :fecha', { fecha: fechaClaseSoloDia })
      .andWhere('m.fechaFin >= :fecha', { fecha: fechaClaseSoloDia })
      .getOne();

    if (!membresia) {
      throw new ConflictException(
        `El socio con id ${socioId} no cuenta con una membresía vigente para la fecha de la clase (${fechaClaseSoloDia}).`,
      );
    }

    const plan = await this.planRepo.findOneBy({ id: membresia.planId });
    if (!plan) {
      throw new NotFoundException(
        `El plan asociado (id ${membresia.planId}) no fue encontrado.`,
      );
    }

    const ocupados = await this.reservaRepo
      .createQueryBuilder('r')
      .where('r.claseId = :claseId', { claseId })
      .andWhere('r.estado IN (:...estados)', {
        estados: ['reservada', 'asistio'],
      })
      .getCount();

    if (ocupados >= clase.cupo) {
      throw new ConflictException(
        `La clase con id ${claseId} ya alcanzó su cupo máximo (${clase.cupo}).`,
      );
    }

    const { inicioSemana, finSemana } = this.obtenerRangoSemana(inicioClase);
    const clasesEnSemana = await this.reservaRepo
      .createQueryBuilder('r')
      .innerJoin(Clase, 'c', 'c.id = r.claseId')
      .where('r.socioId = :socioId', { socioId })
      .andWhere('r.estado != :cancelada', { cancelada: 'cancelada' })
      .andWhere('c.fechaHoraInicio >= :inicioSemana', { inicioSemana })
      .andWhere('c.fechaHoraInicio <= :finSemana', { finSemana })
      .getCount();

    if (clasesEnSemana >= plan.clasesSemanales) {
      throw new ConflictException(
        `El socio con id ${socioId} ya alcanzó el límite semanal de ${plan.clasesSemanales} clases de su plan.`,
      );
    }

    const cruceHorario = await this.reservaRepo
      .createQueryBuilder('r')
      .innerJoin(Clase, 'c', 'c.id = r.claseId')
      .where('r.socioId = :socioId', { socioId })
      .andWhere('r.estado = :reservada', { reservada: 'reservada' })
      .andWhere('c.fechaHoraInicio < :finClase', { finClase })
      .andWhere('c.fechaHoraFin > :inicioClase', { inicioClase })
      .getOne();

    if (cruceHorario) {
      throw new ConflictException(
        `El socio con id ${socioId} ya tiene otra clase reservada que se cruza con este horario.`,
      );
    }

    const nuevaReserva = this.reservaRepo.create({
      socioId,
      claseId,
      estado: 'reservada',
      fechaCancelacion: null,
    });

    const reservaGuardada = await this.reservaRepo.save(nuevaReserva);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'CREAR_RESERVA',
      metodo: 'POST',
      ruta: '/api/fitzone/reservas',
      codigoRespuesta: 201,
      entidad: 'reserva',
      entidadId: reservaGuardada.id,
      estadoAnterior: null,
      estadoNuevo: { ...reservaGuardada },
    });

    return reservaGuardada;
  }

  async findAll(filtros?: {
    socioId?: number;
    claseId?: number;
    estado?: string;
  }): Promise<Reserva[]> {
    const query = this.reservaRepo.createQueryBuilder('reserva');

    if (filtros?.socioId !== undefined) {
      query.andWhere('reserva.socioId = :socioId', {
        socioId: filtros.socioId,
      });
    }

    if (filtros?.claseId !== undefined) {
      query.andWhere('reserva.claseId = :claseId', {
        claseId: filtros.claseId,
      });
    }

    if (filtros?.estado) {
      query.andWhere('reserva.estado = :estado', { estado: filtros.estado });
    }

    query.orderBy('reserva.fechaReserva', 'DESC');

    return await query.getMany();
  }

  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservaRepo.findOneBy({ id });

    if (!reserva) {
      throw new NotFoundException(`La reserva con id ${id} no fue encontrada.`);
    }

    return reserva;
  }

  async cancelar(id: number, usuario?: any): Promise<Reserva> {
    const reserva = await this.findOne(id);
    const estadoAnterior = { ...reserva };

    if (reserva.estado === 'cancelada') {
      throw new ConflictException(
        `La reserva con id ${id} ya se encuentra cancelada.`,
      );
    }

    if (reserva.estado === 'asistio' || reserva.estado === 'no asistio') {
      throw new ConflictException(
        `No se puede cancelar una reserva que ya tiene asistencia registrada (${reserva.estado}).`,
      );
    }

    const clase = await this.claseRepo.findOneBy({ id: reserva.claseId });
    if (!clase) {
      throw new NotFoundException(
        `La clase asociada (id ${reserva.claseId}) no fue encontrada.`,
      );
    }

    const ahora = new Date();
    const inicioClase = new Date(clase.fechaHoraInicio);
    const diferenciaMs = inicioClase.getTime() - ahora.getTime();
    const dosHorasMs = 2 * 60 * 60 * 1000;

    if (diferenciaMs < dosHorasMs) {
      throw new ConflictException(
        'Una reserva solo puede cancelarse con al menos 2 horas de anticipación al inicio de la clase.',
      );
    }

    reserva.estado = 'cancelada';
    reserva.fechaCancelacion = ahora;

    const reservaCancelada = await this.reservaRepo.save(reserva);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'CANCELAR_RESERVA',
      metodo: 'PATCH',
      ruta: `/api/fitzone/reservas/${id}/cancelar`,
      codigoRespuesta: 200,
      entidad: 'reserva',
      entidadId: reservaCancelada.id,
      estadoAnterior,
      estadoNuevo: { ...reservaCancelada },
    });

    return reservaCancelada;
  }

  private obtenerRangoSemana(fecha: Date): {
    inicioSemana: Date;
    finSemana: Date;
  } {
    const copia = new Date(fecha);
    const dia = copia.getDay();
    const diffLunes = dia === 0 ? -6 : 1 - dia;

    const inicioSemana = new Date(copia);
    inicioSemana.setDate(copia.getDate() + diffLunes);
    inicioSemana.setHours(0, 0, 0, 0);

    const finSemana = new Date(inicioSemana);
    finSemana.setDate(inicioSemana.getDate() + 6);
    finSemana.setHours(23, 59, 59, 999);

    return { inicioSemana, finSemana };
  }
}