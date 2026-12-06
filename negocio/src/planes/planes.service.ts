import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { Plan, TIPOS_PLAN } from './entities/plan.entity';

/**
 * Servicio con las reglas de negocio y acceso a datos para los planes.
 */
@Injectable()
export class PlanesService {
  constructor(
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
  ) {}

  /**
   * Crea un nuevo plan validando que no exista otro con el mismo nombre (409).
   */
  async create(dto: CreatePlanDto): Promise<Plan> {
    // Verifica duplicidad por nombre antes de insertar
    const existe = await this.planRepository.findOne({
      where: { nombre: dto.nombre },
    });
    if (existe) {
      throw new ConflictException(`Ya existe un plan con el nombre "${dto.nombre}".`);
    }

    // Fuerza activo: true al crear el plan
    const plan = this.planRepository.create({
      ...dto,
      activo: true,
    });
    return this.planRepository.save(plan);
  }

  /**
   * Lista planes aplicando filtros opcionales por `tipo` y/o `activo`.
   */
  async findAll(tipo?: string, activo?: boolean): Promise<Plan[]> {
    // Si se envía `tipo`, valida que esté dentro de los valores permitidos (400 si no)
    if (tipo !== undefined && !TIPOS_PLAN.includes(tipo as (typeof TIPOS_PLAN)[number])) {
      throw new BadRequestException(
        'El parámetro tipo debe ser mensual, trimestral o anual.',
      );
    }

    // Construye el objeto de filtros dinámicamente según los parámetros presentes
    const where: Record<string, unknown> = {};
    if (tipo !== undefined) {
      where.tipo = tipo;
    }
    if (activo !== undefined) {
      where.activo = activo;
    }

    return this.planRepository.find({
      where,
      order: { id: 'ASC' },
    });
  }

  /**
   * Busca un plan por su ID y lanza 404 si no existe.
   */
  async findOne(id: number): Promise<Plan> {
    const plan = await this.planRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`No existe un plan con el ID ${id}.`);
    }
    return plan;
  }

  /**
   * Actualiza parcialmente un plan existente; valida existencia (404) y nombre duplicado en otro plan (409).
   */
  async update(id: number, dto: UpdatePlanDto): Promise<Plan> {
    const plan = await this.findOne(id);

    // Solo comprueba colisión de nombre si se envía un nombre distinto al actual
    if (dto.nombre && dto.nombre !== plan.nombre) {
      const duplicado = await this.planRepository.findOne({
        where: { nombre: dto.nombre },
      });
      if (duplicado && duplicado.id !== id) {
        throw new ConflictException(`Ya existe otro plan con el nombre "${dto.nombre}".`);
      }
    }

    Object.assign(plan, dto);
    return this.planRepository.save(plan);
  }

  /**
   * Desactiva lógicamente un plan (activo = false) para conservar el historial de membresías.
   */
  async desactivar(id: number): Promise<Plan> {
    const plan = await this.findOne(id);
    plan.activo = false;
    return this.planRepository.save(plan);
  }
}