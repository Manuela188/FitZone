import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Membresia } from '../membresias/entities/membresia.entity';
import { Plan } from '../planes/entities/plan.entity';
import { Socio } from '../socios/entities/socio.entity';
import { QueryIngresosPorPlanDto } from './dto/query-ingresos-por-plan.dto';

const ZONA_HORARIA_COLOMBIA = 'America/Bogota';
const FORMATO_FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

export interface MembresiaPorVencerItem {
  membresiaId: number;
  fechaVencimiento: string;
  estado: string;
  precioPagado: number;
  socio: Socio | { id: number };
  plan: Plan | { id: number };
}

export interface IngresoPorPlanItem {
  planId: number;
  plan: Plan | { id: number };
  totalIngresos: number;
  cantidadMembresias: number;
}

/**
 * Servicio de solo lectura para generar reportes sobre membresías, socios y planes.
 */
@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Membresia)
    private readonly membresiaRepository: Repository<Membresia>,
    @InjectRepository(Socio)
    private readonly socioRepository: Repository<Socio>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
  ) {}

  /**
   * Obtiene la fecha actual (YYYY-MM-DD) en hora de Colombia.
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
   * Valida y convierte una fecha YYYY-MM-DD a timestamp UTC para cálculos exactos.
   */
  private validarYConvertirFecha(fecha: string, nombreCampo: string): number {
    if (!FORMATO_FECHA_REGEX.test(fecha)) {
      throw new BadRequestException(
        `El parámetro ${nombreCampo} debe tener el formato YYYY-MM-DD.`,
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
   * Suma días enteros a una fecha YYYY-MM-DD y devuelve YYYY-MM-DD.
   */
  private sumarDias(fecha: string, dias: number): string {
    const baseUtc = this.validarYConvertirFecha(fecha, 'fecha');
    const resultado = new Date(baseUtc + dias * MS_POR_DIA);

    const anio = resultado.getUTCFullYear();
    const mes = String(resultado.getUTCMonth() + 1).padStart(2, '0');
    const dia = String(resultado.getUTCDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  /**
   * 4.1 Membresías vigentes con fechaFin entre hoy y hoy + 7 días (hora Colombia),
   * ordenadas por fecha de vencimiento más cercana, uniendo socio y plan.
   */
  async obtenerMembresiasPorVencer(): Promise<MembresiaPorVencerItem[]> {
    const hoy = this.obtenerHoyColombia();
    const limite = this.sumarDias(hoy, 7);

    await this.membresiaRepository
      .createQueryBuilder()
      .update(Membresia)
      .set({ estado: 'vencida' })
      .where('estado = :estado', { estado: 'vigente' })
      .andWhere('fechaFin < :hoy', { hoy })
      .execute();

    const membresias = await this.membresiaRepository
      .createQueryBuilder('membresia')
      .where('membresia.estado = :estado', { estado: 'vigente' })
      .andWhere('membresia.fechaFin >= :hoy', { hoy })
      .andWhere('membresia.fechaFin <= :limite', { limite })
      .orderBy('membresia.fechaFin', 'ASC')
      .addOrderBy('membresia.id', 'ASC')
      .getMany();

    if (membresias.length === 0) {
      return [];
    }

    const socios = await this.socioRepository.find();
    const planes = await this.planRepository.find();

    const sociosMap = new Map(socios.map((s) => [s.id, s]));
    const planesMap = new Map(planes.map((p) => [p.id, p]));

    return membresias.map((m) => ({
      membresiaId: m.id,
      fechaVencimiento: m.fechaFin,
      estado: m.estado,
      precioPagado: Number(m.precioPagado),
      socio: sociosMap.get(m.socioId) ?? { id: m.socioId },
      plan: planesMap.get(m.planId) ?? { id: m.planId },
    }));
  }

  /**
   * 4.2 Suma precioPagado y cuenta membresías por plan en el rango [desde, hasta],
   * ordenadas de mayor a menor ingreso.
   */
  async obtenerIngresosPorPlan(
    query: QueryIngresosPorPlanDto,
  ): Promise<IngresoPorPlanItem[]> {
    const tsDesde = this.validarYConvertirFecha(query.desde, 'desde');
    const tsHasta = this.validarYConvertirFecha(query.hasta, 'hasta');

    if (tsDesde > tsHasta) {
      throw new BadRequestException(
        'El parámetro desde no puede ser mayor que hasta.',
      );
    }

    const membresias = await this.membresiaRepository.find({
      where: {
        fechaInicio: Between(query.desde, query.hasta),
      },
    });

    if (membresias.length === 0) {
      return [];
    }

    const planes = await this.planRepository.find();
    const planesMap = new Map(planes.map((p) => [p.id, p]));

    const acumuladoPorPlan = new Map<
      number,
      { planId: number; totalIngresos: number; cantidadMembresias: number }
    >();

    for (const m of membresias) {
      const actual = acumuladoPorPlan.get(m.planId) ?? {
        planId: m.planId,
        totalIngresos: 0,
        cantidadMembresias: 0,
      };

      actual.totalIngresos = Number(
        (actual.totalIngresos + Number(m.precioPagado)).toFixed(2),
      );
      actual.cantidadMembresias += 1;
      acumuladoPorPlan.set(m.planId, actual);
    }

    return Array.from(acumuladoPorPlan.values())
      .map((item) => ({
        planId: item.planId,
        plan: planesMap.get(item.planId) ?? { id: item.planId },
        totalIngresos: item.totalIngresos,
        cantidadMembresias: item.cantidadMembresias,
      }))
      .sort((a, b) => b.totalIngresos - a.totalIngresos);
  }
}
