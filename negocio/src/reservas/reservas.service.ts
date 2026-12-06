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
import { CreateReservaDto } from './dto/create-reserva.dto';

// Permite que NestJS pueda utilizar este servicio mediante inyección de dependencias.
@Injectable()
export class ReservasService {
  // Inyecta los repositorios necesarios para consultar y guardar la información de reservas,
  // clases, socios, planes y membresías en la base de datos.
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
  ) {}

  // Registra una nueva reserva aplicando las reglas de negocio correspondientes.
  async create(createDto: CreateReservaDto): Promise<Reserva> {
    // Obtiene los identificadores del socio y de la clase desde los datos recibidos.
    const { socioId, claseId } = createDto;

    // 1. Verifica que el socio exista y se encuentre activo.
    const socio = await this.socioRepo.findOneBy({ id: socioId });
    if (!socio) {
      throw new NotFoundException(`El socio con id ${socioId} no fue encontrado.`);
    }
    if (!socio.activo) {
      throw new ConflictException(
        `El socio con id ${socioId} está inactivo y no puede realizar reservas.`,
      );
    }

    // 2. Verifica que la clase exista y esté disponible para recibir reservas.
    const clase = await this.claseRepo.findOneBy({ id: claseId });
    if (!clase) {
      throw new NotFoundException(`La clase con id ${claseId} no fue encontrada.`);
    }
    if (clase.estado !== 'programada') {
      throw new ConflictException(
        `La clase con id ${claseId} no está disponible para reservas (estado: ${clase.estado}).`,
      );
    }

    // Convierte las fechas de inicio y fin de la clase a objetos Date para realizar comparaciones.
    const inicioClase = new Date(clase.fechaHoraInicio);
    const finClase = new Date(clase.fechaHoraFin);

    // 3. Evita que un socio tenga más de una reserva activa para la misma clase.
    const reservaDuplicada = await this.reservaRepo.findOne({
      where: { socioId, claseId, estado: 'reservada' },
    });
    if (reservaDuplicada) {
      throw new ConflictException(
        `El socio con id ${socioId} ya tiene una reserva activa en la clase ${claseId}.`,
      );
    }

    // 4. Busca una membresía vigente que cubra la fecha en la que se realizará la clase.
    const fechaClaseSoloDia = inicioClase.toISOString().slice(0, 10);
    const membresia = await this.membresiaRepo
      .createQueryBuilder('m')
      .where('m.socioId = :socioId', { socioId })
      .andWhere('m.estado = :estado', { estado: 'vigente' })
      .andWhere('m.fechaInicio <= :fecha', { fecha: fechaClaseSoloDia })
      .andWhere('m.fechaFin >= :fecha', { fecha: fechaClaseSoloDia })
      .getOne();

    // Si el socio no tiene una membresía válida para ese día, no puede reservar.
    if (!membresia) {
      throw new ConflictException(
        `El socio con id ${socioId} no cuenta con una membresía vigente para la fecha de la clase (${fechaClaseSoloDia}).`,
      );
    }

    // Obtiene el plan asociado a la membresía para consultar sus condiciones.
    const plan = await this.planRepo.findOneBy({ id: membresia.planId });
    if (!plan) {
      throw new NotFoundException(
        `El plan asociado (id ${membresia.planId}) no fue encontrado.`,
      );
    }

    // 5. Cuenta las reservas que ocupan un cupo en la clase.
    // Se consideran tanto las reservas activas como las de socios que ya asistieron.
    const ocupados = await this.reservaRepo
      .createQueryBuilder('r')
      .where('r.claseId = :claseId', { claseId })
      .andWhere('r.estado IN (:...estados)', {
        estados: ['reservada', 'asistio'],
      })
      .getCount();

    // Impide crear una reserva cuando la clase ya alcanzó su capacidad máxima.
    if (ocupados >= clase.cupo) {
      throw new ConflictException(
        `La clase con id ${claseId} ya alcanzó su cupo máximo (${clase.cupo}).`,
      );
    }

    // 6. Calcula el rango de la semana de la clase y consulta cuántas clases
    // tiene reservadas el socio durante ese período.
    const { inicioSemana, finSemana } = this.obtenerRangoSemana(inicioClase);
    const clasesEnSemana = await this.reservaRepo
      .createQueryBuilder('r')
      .innerJoin(Clase, 'c', 'c.id = r.claseId')
      .where('r.socioId = :socioId', { socioId })
      .andWhere('r.estado != :cancelada', { cancelada: 'cancelada' })
      .andWhere('c.fechaHoraInicio >= :inicioSemana', { inicioSemana })
      .andWhere('c.fechaHoraInicio <= :finSemana', { finSemana })
      .getCount();

    // Verifica que el socio no supere el límite semanal establecido en su plan.
    if (clasesEnSemana >= plan.clasesSemanales) {
      throw new ConflictException(
        `El socio con id ${socioId} ya alcanzó el límite semanal de ${plan.clasesSemanales} clases de su plan.`,
      );
    }

    // 7. Comprueba que el socio no tenga otra reserva activa cuyo horario
    // coincida total o parcialmente con el de la clase que desea reservar.
    const cruceHorario = await this.reservaRepo
      .createQueryBuilder('r')
      .innerJoin(Clase, 'c', 'c.id = r.claseId')
      .where('r.socioId = :socioId', { socioId })
      .andWhere('r.estado = :reservada', { reservada: 'reservada' })
      .andWhere('c.fechaHoraInicio < :finClase', { finClase })
      .andWhere('c.fechaHoraFin > :inicioClase', { inicioClase })
      .getOne();

    // Si existe una reserva con cruce de horario, se impide registrar la nueva.
    if (cruceHorario) {
      throw new ConflictException(
        `El socio con id ${socioId} ya tiene otra clase reservada que se cruza con este horario.`,
      );
    }

    // Crea la reserva con estado inicial "reservada" y sin fecha de cancelación.
    const nuevaReserva = this.reservaRepo.create({
      socioId,
      claseId,
      estado: 'reservada',
      fechaCancelacion: null,
    });

    // Guarda la nueva reserva en la base de datos y devuelve el registro creado.
    return await this.reservaRepo.save(nuevaReserva);
  }

  // Consulta las reservas y permite aplicar filtros por socio, clase y estado.
  async findAll(filtros?: {
    socioId?: number;
    claseId?: number;
    estado?: string;
  }): Promise<Reserva[]> {
    // Construye la consulta inicial sobre la tabla de reservas.
    const query = this.reservaRepo.createQueryBuilder('reserva');

    // Agrega el filtro por socio si se recibió su identificador.
    if (filtros?.socioId !== undefined) {
      query.andWhere('reserva.socioId = :socioId', {
        socioId: filtros.socioId,
      });
    }

    // Agrega el filtro por clase si se recibió su identificador.
    if (filtros?.claseId !== undefined) {
      query.andWhere('reserva.claseId = :claseId', {
        claseId: filtros.claseId,
      });
    }

    // Filtra por el estado de la reserva cuando se especifica.
    if (filtros?.estado) {
      query.andWhere('reserva.estado = :estado', { estado: filtros.estado });
    }

    // Ordena los resultados desde la reserva más reciente hasta la más antigua.
    query.orderBy('reserva.fechaReserva', 'DESC');

    // Ejecuta la consulta y devuelve las reservas encontradas.
    return await query.getMany();
  }

  // Busca una reserva específica por su identificador.
  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservaRepo.findOneBy({ id });

    // Si no existe una reserva con ese ID, devuelve un error 404.
    if (!reserva) {
      throw new NotFoundException(`La reserva con id ${id} no fue encontrada.`);
    }

    return reserva;
  }

  // Cancela una reserva siempre que cumpla con las condiciones establecidas.
  async cancelar(id: number): Promise<Reserva> {
    // Busca primero la reserva que se desea cancelar.
    const reserva = await this.findOne(id);

    // Evita cancelar una reserva que ya fue cancelada anteriormente.
    if (reserva.estado === 'cancelada') {
      throw new ConflictException(
        `La reserva con id ${id} ya se encuentra cancelada.`,
      );
    }

    // No permite cancelar reservas que ya tienen una asistencia registrada.
    if (reserva.estado === 'asistio' || reserva.estado === 'no asistio') {
      throw new ConflictException(
        `No se puede cancelar una reserva que ya tiene asistencia registrada (${reserva.estado}).`,
      );
    }

    // Busca la clase asociada para conocer su fecha y hora de inicio.
    const clase = await this.claseRepo.findOneBy({ id: reserva.claseId });
    if (!clase) {
      throw new NotFoundException(
        `La clase asociada (id ${reserva.claseId}) no fue encontrada.`,
      );
    }

    // Verifica que la cancelación se realice con al menos 2 horas de anticipación.
    const ahora = new Date();
    const inicioClase = new Date(clase.fechaHoraInicio);
    const diferenciaMs = inicioClase.getTime() - ahora.getTime();
    const dosHorasMs = 2 * 60 * 60 * 1000;

    // Si faltan menos de 2 horas para el inicio, la cancelación no está permitida.
    if (diferenciaMs < dosHorasMs) {
      throw new ConflictException(
        'Una reserva solo puede cancelarse con al menos 2 horas de anticipación al inicio de la clase.',
      );
    }

    // Actualiza el estado de la reserva y registra la fecha en la que se canceló.
    reserva.estado = 'cancelada';
    reserva.fechaCancelacion = ahora;

    // Guarda los cambios realizados en la reserva.
    return await this.reservaRepo.save(reserva);
  }

  // Calcula el inicio y el final de la semana correspondiente a una fecha.
  // La semana se considera desde el lunes hasta el domingo.
  private obtenerRangoSemana(fecha: Date): {
    inicioSemana: Date;
    finSemana: Date;
  } {
    // Crea una copia de la fecha original para evitar modificarla.
    const copia = new Date(fecha);

    // Obtiene el día de la semana: 0 = domingo, 1 = lunes ... 6 = sábado.
    const dia = copia.getDay();

    // Calcula cuántos días se deben retroceder o avanzar para llegar al lunes.
    const diffLunes = dia === 0 ? -6 : 1 - dia;

    // Establece el lunes como inicio de la semana a las 00:00:00.
    const inicioSemana = new Date(copia);
    inicioSemana.setDate(copia.getDate() + diffLunes);
    inicioSemana.setHours(0, 0, 0, 0);

    // Calcula el domingo como final de la semana a las 23:59:59.999.
    const finSemana = new Date(inicioSemana);
    finSemana.setDate(inicioSemana.getDate() + 6);
    finSemana.setHours(23, 59, 59, 999);

    // Devuelve el rango completo de la semana para utilizarlo en las consultas.
    return { inicioSemana, finSemana };
  }
}
