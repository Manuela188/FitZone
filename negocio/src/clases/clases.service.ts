import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Clase } from './entities/clase.entity';
import { Entrenador } from '../entrenadores/entities/entrenador.entity';
import { AuditService } from '../audit/audit.service';
import { CreateClaseDto } from './dto/create-clase.dto';
import { UpdateClaseDto } from './dto/update-clase.dto';

@Injectable()
export class ClasesService {
  constructor(
    @InjectRepository(Clase)
    private readonly claseRepo: Repository<Clase>,
    @InjectRepository(Entrenador)
    private readonly entrenadorRepo: Repository<Entrenador>,
    private readonly auditService: AuditService,
  ) {}

  async create(createDto: CreateClaseDto, usuario?: any): Promise<Clase> {
    const inicio = new Date(createDto.fechaHoraInicio);
    const fin = new Date(createDto.fechaHoraFin);

    if (fin <= inicio) {
      throw new BadRequestException(
        'El campo fechaHoraFin debe ser posterior al campo fechaHoraInicio.',
      );
    }

    const entrenador = await this.entrenadorRepo.findOneBy({
      id: createDto.entrenadorId,
    });

    if (!entrenador) {
      throw new NotFoundException(
        `El entrenador con id ${createDto.entrenadorId} no fue encontrado.`,
      );
    }

    if (!entrenador.activo) {
      throw new ConflictException(
        `El entrenador con id ${createDto.entrenadorId} se encuentra inactivo y no puede dictar clases.`,
      );
    }

    await this.validarCruceHorarioEntrenador(
      createDto.entrenadorId,
      inicio,
      fin,
    );

    const nuevaClase = this.claseRepo.create({
      ...createDto,
      fechaHoraInicio: inicio,
      fechaHoraFin: fin,
    });

    const claseGuardada = await this.claseRepo.save(nuevaClase);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'CREAR_CLASE',
      metodo: 'POST',
      ruta: '/api/fitzone/clases',
      codigoRespuesta: 201,
      entidad: 'clase',
      entidadId: claseGuardada.id,
      estadoAnterior: null,
      estadoNuevo: { ...claseGuardada },
    });

    return claseGuardada;
  }

  async findAll(filtros?: {
    tipo?: string;
    entrenadorId?: number;
    desde?: string;
    hasta?: string;
  }): Promise<Clase[]> {
    const query = this.claseRepo.createQueryBuilder('clase');

    if (filtros?.tipo) {
      query.andWhere('LOWER(clase.tipo) LIKE LOWER(:tipo)', {
        tipo: `%${filtros.tipo}%`,
      });
    }

    if (filtros?.entrenadorId !== undefined) {
      query.andWhere('clase.entrenadorId = :entrenadorId', {
        entrenadorId: filtros.entrenadorId,
      });
    }

    if (filtros?.desde) {
      query.andWhere('DATE(clase.fechaHoraInicio) >= :desde', {
        desde: filtros.desde,
      });
    }

    if (filtros?.hasta) {
      query.andWhere('DATE(clase.fechaHoraInicio) <= :hasta', {
        hasta: filtros.hasta,
      });
    }

    query.orderBy('clase.fechaHoraInicio', 'ASC');

    return await query.getMany();
  }

  async findOne(id: number): Promise<Clase> {
    const clase = await this.claseRepo.findOneBy({ id });

    if (!clase) {
      throw new NotFoundException(`La clase con id ${id} no fue encontrada.`);
    }

    return clase;
  }

  async update(
    id: number,
    updateDto: UpdateClaseDto & Partial<CreateClaseDto>,
    usuario?: any,
  ): Promise<Clase> {
    const clase = await this.findOne(id);
    const estadoAnterior = { ...clase };

    const entrenadorIdFinal = updateDto.entrenadorId ?? clase.entrenadorId;

    const inicioFinal = updateDto.fechaHoraInicio
      ? new Date(updateDto.fechaHoraInicio)
      : new Date(clase.fechaHoraInicio);

    const finFinal = updateDto.fechaHoraFin
      ? new Date(updateDto.fechaHoraFin)
      : new Date(clase.fechaHoraFin);

    if (finFinal <= inicioFinal) {
      throw new BadRequestException(
        'El campo fechaHoraFin debe ser posterior al campo fechaHoraInicio.',
      );
    }

    if (updateDto.entrenadorId) {
      const entrenador = await this.entrenadorRepo.findOneBy({
        id: updateDto.entrenadorId,
      });

      if (!entrenador) {
        throw new NotFoundException(
          `El entrenador con id ${updateDto.entrenadorId} no fue encontrado.`,
        );
      }

      if (!entrenador.activo) {
        throw new ConflictException(
          `El entrenador con id ${updateDto.entrenadorId} se encuentra inactivo.`,
        );
      }
    }

    const estadoFinal = updateDto.estado ?? clase.estado;

    if (estadoFinal !== 'cancelada') {
      await this.validarCruceHorarioEntrenador(
        entrenadorIdFinal,
        inicioFinal,
        finFinal,
        id,
      );
    }

    Object.assign(clase, {
      ...updateDto,
      fechaHoraInicio: inicioFinal,
      fechaHoraFin: finFinal,
    });

    const claseActualizada = await this.claseRepo.save(clase);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'ACTUALIZAR_CLASE',
      metodo: 'PATCH',
      ruta: `/api/fitzone/clases/${id}`,
      codigoRespuesta: 200,
      entidad: 'clase',
      entidadId: claseActualizada.id,
      estadoAnterior,
      estadoNuevo: { ...claseActualizada },
    });

    return claseActualizada;
  }

  private async validarCruceHorarioEntrenador(
    entrenadorId: number,
    inicio: Date,
    fin: Date,
    claseIdExcluir?: number,
  ): Promise<void> {
    const query = this.claseRepo
      .createQueryBuilder('clase')
      .where('clase.entrenadorId = :entrenadorId', { entrenadorId })
      .andWhere('clase.estado != :cancelada', { cancelada: 'cancelada' })
      .andWhere('clase.fechaHoraInicio < :fin', { fin })
      .andWhere('clase.fechaHoraFin > :inicio', { inicio });

    if (claseIdExcluir !== undefined) {
      query.andWhere('clase.id != :claseIdExcluir', { claseIdExcluir });
    }

    const claseCruce = await query.getOne();

    if (claseCruce) {
      throw new ConflictException(
        `El entrenador con id ${entrenadorId} ya tiene una clase programada en ese horario (clase id ${claseCruce.id}).`,
      );
    }
  }
}