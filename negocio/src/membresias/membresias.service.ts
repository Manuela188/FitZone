import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanesService } from '../planes/planes.service';
import { SociosService } from '../socios/socios.service';
import { CreateMembresiaDto } from './dto/create-membresia.dto';
import {
  ESTADOS_MEMBRESIA,
  EstadoMembresia,
  Membresia,
} from './entities/membresia.entity';

const ZONA_HORARIA_COLOMBIA = 'America/Bogota';
const FORMATO_FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/**
 * Servicio con las reglas de negocio para gestión de membresías.
 */
@Injectable()
export class MembresiasService {
  constructor(
    @InjectRepository(Membresia)
    private readonly membresiaRepository: Repository<Membresia>,
    private readonly sociosService: SociosService,
    private readonly planesService: PlanesService,
  ) {}

  /**
   * Obtiene la fecha actual (YYYY-MM-DD) en zona horaria de Colombia.
   */
  private obtenerHoyColombia(): string {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: ZONA_HORARIA_COLOMBIA,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const anio = partes.find((p) => p.type === 'year')?.value;
    const mes = partes.find((p) => p.type === 'month')?.value;
    const dia = partes.find((p) => p.type === 'day')?.value;

    return `${anio}-${mes}-${dia}`;
  }

  /**
   * Valida y convierte una fecha YYYY-MM-DD a timestamp UTC de medianoche.
   */
  private fechaATimestampUtc(fecha: string, nombreCampo = 'fecha'): number {
    if (!FORMATO_FECHA_REGEX.test(fecha)) {
      throw new BadRequestException(
        `El campo ${nombreCampo} debe tener el formato YYYY-MM-DD.`,
      );
    }

    const [anioStr, mesStr, diaStr] = fecha.split('-');
    const anio = Number(anioStr);
    const mes = Number(mesStr);
    const dia = Number(diaStr);

    const timestamp = Date.UTC(anio, mes - 1, dia);
    const verificacion = new Date(timestamp);

    if (
      verificacion.getUTCFullYear() !== anio ||
      verificacion.getUTCMonth() !== mes - 1 ||
      verificacion.getUTCDate() !== dia
    ) {
      throw new BadRequestException(
        `La fecha en ${nombreCampo} ("${fecha}") no es una fecha calendario válida.`,
      );
    }

    return timestamp;
  }

  /**
   * Suma una cantidad de días enteros a una fecha YYYY-MM-DD y devuelve YYYY-MM-DD.
   */
  private sumarDias(fecha: string, dias: number): string {
    const baseUtc = this.fechaATimestampUtc(fecha);
    const resultado = new Date(baseUtc + dias * MS_POR_DIA);

    const anio = resultado.getUTCFullYear();
    const mes = String(resultado.getUTCMonth() + 1).padStart(2, '0');
    const dia = String(resultado.getUTCDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  /**
   * Recalcula el estado si la membresía ya venció respecto a hoy en Colombia y persiste si cambió.
   */
  private async sincronizarVencimiento(membresia: Membresia): Promise<Membresia> {
    const hoy = this.obtenerHoyColombia();
    if (membresia.estado === 'vigente' && membresia.fechaFin < hoy) {
      membresia.estado = 'vencida';
      return this.membresiaRepository.save(membresia);
    }
    return membresia;
  }

  /**
   * Verifica si dos rangos cerrados [inicioA, finA] e [inicioB, finB] en formato YYYY-MM-DD se cruzan.
   */
  private hayCruceFechas(
    inicioA: string,
    finA: string,
    inicioB: string,
    finB: string,
  ): boolean {
    return inicioA <= finB && inicioB <= finA;
  }

  /**
   * Registra la compra de una membresía aplicando las 5 reglas de negocio.
   */
  async create(dto: CreateMembresiaDto): Promise<Membresia> {
    // 1. El socio debe existir (404) y estar activo (409)
    const socio = await this.sociosService.findOne(dto.socioId);
    if (socio.activo === false) {
      throw new ConflictException(
        `El socio con ID ${dto.socioId} está inactivo y no puede adquirir membresías.`,
      );
    }

    // 2. El plan debe existir (404) y estar activo (409)
    const plan = await this.planesService.findOne(dto.planId);
    if (plan.activo === false) {
      throw new ConflictException(
        `El plan con ID ${dto.planId} está inactivo y no está disponible.`,
      );
    }

    // 4. fechaInicio (por defecto hoy en Colombia) y fechaFin = fechaInicio + duracionDias
    const fechaInicio = dto.fechaInicio ?? this.obtenerHoyColombia();
    const fechaFin = this.sumarDias(fechaInicio, plan.duracionDias - 1);

    // 3. El socio no puede tener otra membresía vigente que se cruce con las nuevas fechas (409)
    const membresiasSocio = await this.membresiaRepository.find({
      where: { socioId: dto.socioId },
    });

    for (const existente of membresiasSocio) {
      const actualizada = await this.sincronizarVencimiento(existente);
      if (
        actualizada.estado === 'vigente' &&
        this.hayCruceFechas(
          fechaInicio,
          fechaFin,
          actualizada.fechaInicio,
          actualizada.fechaFin,
        )
      ) {
        throw new ConflictException(
          `El socio ya tiene una membresía vigente (#${actualizada.id}) que se cruza con el rango ${fechaInicio} a ${fechaFin}.`,
        );
      }
    }

    // 5. precioPagado = precio del plan en ese momento; estado inicial = vigente
    const nuevaMembresia = this.membresiaRepository.create({
      socioId: dto.socioId,
      planId: dto.planId,
      fechaInicio,
      fechaFin,
      estado: 'vigente',
      precioPagado: Number(plan.precio),
    });

    return this.membresiaRepository.save(nuevaMembresia);
  }

  /**
   * Renueva una membresía creando una nueva con el mismo plan.
   * Si la anterior sigue vigente, empieza el día siguiente a su fechaFin; si ya venció, empieza hoy.
   */
  async renovar(id: number): Promise<Membresia> {
    const anterior = await this.findOne(id);

    const socio = await this.sociosService.findOne(anterior.socioId);
    if (socio.activo === false) {
      throw new ConflictException(
        `El socio con ID ${anterior.socioId} está inactivo y no puede renovar su membresía.`,
      );
    }

    const plan = await this.planesService.findOne(anterior.planId);
    if (plan.activo === false) {
      throw new ConflictException(
        `El plan con ID ${anterior.planId} está inactivo y no puede renovarse.`,
      );
    }

    const hoy = this.obtenerHoyColombia();
    const fechaInicio =
      anterior.estado === 'vigente' && anterior.fechaFin >= hoy
        ? this.sumarDias(anterior.fechaFin, 1)
        : hoy;

    const fechaFin = this.sumarDias(fechaInicio, plan.duracionDias - 1);

    const membresiasSocio = await this.membresiaRepository.find({
      where: { socioId: anterior.socioId },
    });

    for (const existente of membresiasSocio) {
      const actualizada = await this.sincronizarVencimiento(existente);
      if (
        actualizada.estado === 'vigente' &&
        this.hayCruceFechas(
          fechaInicio,
          fechaFin,
          actualizada.fechaInicio,
          actualizada.fechaFin,
        )
      ) {
        throw new ConflictException(
          `Ya existe una membresía vigente (#${actualizada.id}) que se cruza con la renovación (${fechaInicio} a ${fechaFin}).`,
        );
      }
    }

    const renovada = this.membresiaRepository.create({
      socioId: anterior.socioId,
      planId: anterior.planId,
      fechaInicio,
      fechaFin,
      estado: 'vigente',
      precioPagado: Number(plan.precio),
    });

    return this.membresiaRepository.save(renovada);
  }

  /**
   * Lista membresías con filtros opcionales por socioId y estado, recalculando vencimientos.
   */
  async findAll(socioId?: number, estado?: string): Promise<Membresia[]> {
    if (
      estado !== undefined &&
      !ESTADOS_MEMBRESIA.includes(estado as EstadoMembresia)
    ) {
      throw new BadRequestException(
        'El parámetro estado debe ser vigente, vencida o cancelada.',
      );
    }

    const where: Record<string, unknown> = {};
    if (socioId !== undefined) {
      where.socioId = socioId;
    }

    const registros = await this.membresiaRepository.find({
      where,
      order: { id: 'DESC' },
    });

    const sincronizadas = await Promise.all(
      registros.map((m) => this.sincronizarVencimiento(m)),
    );

    if (estado !== undefined) {
      return sincronizadas.filter((m) => m.estado === estado);
    }

    return sincronizadas;
  }

  /**
   * Busca una membresía por ID (404 si no existe) y actualiza su estado si ya venció.
   */
  async findOne(id: number): Promise<Membresia> {
    const membresia = await this.membresiaRepository.findOne({ where: { id } });
    if (!membresia) {
      throw new NotFoundException(`No existe una membresía con el ID ${id}.`);
    }
    return this.sincronizarVencimiento(membresia);
  }

  /**
   * Cancela una membresía estableciendo estado = 'cancelada' (409 si ya estaba cancelada).
   */
  async cancelar(id: number): Promise<Membresia> {
    const membresia = await this.findOne(id);
    if (membresia.estado === 'cancelada') {
      throw new ConflictException(
        `La membresía con ID ${id} ya se encuentra cancelada.`,
      );
    }

    membresia.estado = 'cancelada';
    return this.membresiaRepository.save(membresia);
  }

  /**
   * Devuelve la membresía vigente de un socio en una fecha dada junto con su plan, o null.
   */
  async obtenerVigente(
    socioId: number,
    fecha?: string,
  ): Promise<{ membresia: Membresia; plan: Awaited<ReturnType<PlanesService['findOne']>> } | null> {
    const fechaConsulta = fecha ?? this.obtenerHoyColombia();
    this.fechaATimestampUtc(fechaConsulta, 'fecha');

    const membresias = await this.membresiaRepository.find({
      where: { socioId },
      order: { fechaFin: 'DESC', id: 'DESC' },
    });

    for (const m of membresias) {
      const sincronizada = await this.sincronizarVencimiento(m);
      if (
        sincronizada.estado !== 'cancelada' &&
        sincronizada.fechaInicio <= fechaConsulta &&
        sincronizada.fechaFin >= fechaConsulta
      ) {
        if (sincronizada.estado === 'vigente') {
          const plan = await this.planesService.findOne(sincronizada.planId);
          return { membresia: sincronizada, plan };
        }
      }
    }

    return null;
  }
}
