import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entrenador } from './entities/entrenador.entity';
import { AuditService } from '../audit/audit.service';
import { CreateEntrenadorDto } from './dto/create-entrenador.dto';
import { UpdateEntrenadorDto } from './dto/update-entrenador.dto';

@Injectable()
export class EntrenadoresService {
  constructor(
    @InjectRepository(Entrenador)
    private readonly entrenadorRepo: Repository<Entrenador>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    createDto: CreateEntrenadorDto,
    usuario?: any,
  ): Promise<Entrenador> {
    const correoExiste = await this.entrenadorRepo.findOneBy({
      correo: createDto.correo,
    });
    if (correoExiste) {
      throw new ConflictException(
        `El campo correo '${createDto.correo}' ya está registrado para otro entrenador `,
      );
    }

    const usuarioVinculado = await this.entrenadorRepo.findOneBy({
      usuarioId: createDto.usuarioId,
    });
    if (usuarioVinculado) {
      throw new ConflictException(
        `El campo usuarioId ${createDto.usuarioId} ya está asociado a otro entrenador`,
      );
    }

    const nuevoEntrenador = this.entrenadorRepo.create(createDto);
    const entrenadorGuardado = await this.entrenadorRepo.save(nuevoEntrenador);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'CREAR_ENTRENADOR',
      metodo: 'POST',
      ruta: '/api/fitzone/entrenadores',
      codigoRespuesta: 201,
      entidad: 'entrenador',
      entidadId: entrenadorGuardado.id,
      estadoAnterior: null,
      estadoNuevo: { ...entrenadorGuardado },
    });

    return entrenadorGuardado;
  }

  async findAll(filtros?: {
    especialidad?: string;
    activo?: boolean;
  }): Promise<Entrenador[]> {
    const query = this.entrenadorRepo.createQueryBuilder('entrenador');

    if (filtros?.especialidad) {
      query.andWhere('LOWER(entrenador.especialidad) LIKE LOWER(:especialidad)', {
        especialidad: `%${filtros.especialidad}%`,
      });
    }

    if (filtros?.activo !== undefined) {
      query.andWhere('entrenador.activo = :activo', {
        activo: filtros.activo,
      });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<Entrenador> {
    const entrenador = await this.entrenadorRepo.findOneBy({ id });

    if (!entrenador) {
      throw new NotFoundException(
        `El entrenador con id ${id} no se encontro en la base de datos`,
      );
    }

    return entrenador;
  }

  async update(
    id: number,
    updateDto: UpdateEntrenadorDto & Partial<CreateEntrenadorDto>,
    usuario?: any,
  ): Promise<Entrenador> {
    const entrenador = await this.findOne(id);
    const estadoAnterior = { ...entrenador };

    if (updateDto.correo && updateDto.correo !== entrenador.correo) {
      const correoExiste = await this.entrenadorRepo.findOneBy({
        correo: updateDto.correo,
      });
      if (correoExiste) {
        throw new ConflictException(
          `El campo correo '${updateDto.correo}' ya está registrado para otro entrenador.`,
        );
      }
    }

    if (updateDto.usuarioId && updateDto.usuarioId !== entrenador.usuarioId) {
      const usuarioVinculado = await this.entrenadorRepo.findOneBy({
        usuarioId: updateDto.usuarioId,
      });
      if (usuarioVinculado) {
        throw new ConflictException(
          `El campo usuarioId ${updateDto.usuarioId} ya lo tiene otro entrenador`,
        );
      }
    }

    Object.assign(entrenador, updateDto);
    const entrenadorActualizado = await this.entrenadorRepo.save(entrenador);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'ACTUALIZAR_ENTRENADOR',
      metodo: 'PATCH',
      ruta: `/api/fitzone/entrenadores/${id}`,
      codigoRespuesta: 200,
      entidad: 'entrenador',
      entidadId: entrenadorActualizado.id,
      estadoAnterior,
      estadoNuevo: { ...entrenadorActualizado },
    });

    return entrenadorActualizado;
  }

  async desactivar(id: number, usuario?: any): Promise<Entrenador> {
    const entrenador = await this.findOne(id);
    const estadoAnterior = { ...entrenador };

    entrenador.activo = false;
    const entrenadorDesactivado = await this.entrenadorRepo.save(entrenador);

    await this.auditService.registrarEvento({
      usuarioId: usuario?.sub ?? usuario?.id ?? null,
      rol: usuario?.rol ?? null,
      tipoAccion: 'DESACTIVAR_ENTRENADOR',
      metodo: 'PATCH',
      ruta: `/api/fitzone/entrenadores/${id}/desactivar`,
      codigoRespuesta: 200,
      entidad: 'entrenador',
      entidadId: entrenadorDesactivado.id,
      estadoAnterior,
      estadoNuevo: { ...entrenadorDesactivado },
    });

    return entrenadorDesactivado;
  }
}