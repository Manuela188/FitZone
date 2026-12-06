import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSocioDto } from './dto/create-socio.dto';
import { UpdateSocioDto } from './dto/update-socio.dto';
import { Socio } from './entities/socio.entity';

/**
 * Servicio encargado de la lógica de negocio y persistencia de socios en FitZone.
 */
@Injectable()
export class SociosService {
  /**
   * Inyecta el repositorio de TypeORM para acceder a la tabla `socios`.
   *
   * @param socioRepository Repositorio de la entidad `Socio`.
   */
  constructor(
    @InjectRepository(Socio)
    private readonly socioRepository: Repository<Socio>,
  ) {}

  /**
   * Crea un nuevo socio validando que no existan duplicados de documento ni correo.
   *
   * @param dto Datos validados para registrar al socio.
   * @returns El socio creado y persistido en base de datos.
   */
  async create(dto: CreateSocioDto): Promise<Socio> {
    // Comprueba que el documento no esté registrado
    const existeDocumento = await this.socioRepository.findOneBy({
      documento: dto.documento,
    });
    if (existeDocumento) {
      throw new ConflictException(
        `El documento ${dto.documento} ya está registrado`,
      );
    }

    // Comprueba que el correo no esté registrado
    const existeCorreo = await this.socioRepository.findOneBy({
      correo: dto.correo,
    });
    if (existeCorreo) {
      throw new ConflictException(
        `El correo ${dto.correo} ya está registrado`,
      );
    }

    const nuevo = this.socioRepository.create(dto);
    return await this.socioRepository.save(nuevo);
  }

  /**
   * Lista los socios registrados; si se envía `activo`, filtra por su estado,
   * y si no viene (`undefined`), devuelve todos los registros.
   *
   * @param activo Filtro opcional por estado activo (`true` o `false`).
   * @returns Lista de socios que cumplen el criterio.
   */
  async findAll(activo?: boolean): Promise<Socio[]> {
    // Aplica el filtro por estado solo cuando `activo` está definido
    if (activo !== undefined) {
      return await this.socioRepository.find({ where: { activo } });
    }
    return await this.socioRepository.find();
  }

  /**
   * Busca un socio por su identificador único y lanza `404` si no existe.
   *
   * @param id Identificador numérico del socio.
   * @returns El socio encontrado.
   */
  async findOne(id: number): Promise<Socio> {
    const socio = await this.socioRepository.findOneBy({ id });
    if (!socio) {
      throw new NotFoundException(`No existe el socio con id ${id}`);
    }
    return socio;
  }

  /**
   * Actualiza parcialmente los datos de un socio existente validando que no se
   * generen duplicados de documento ni de correo con otros registros.
   *
   * @param id Identificador del socio a actualizar.
   * @param dto Datos parciales enviados para modificar el socio.
   * @returns El socio actualizado y guardado en base de datos.
   */
  async update(id: number, dto: UpdateSocioDto): Promise<Socio> {
    // Busca el socio por id; si no existe, findOne lanza NotFoundException (404)
    const socio = await this.findOne(id);

    // Solo verifica duplicados si el documento viene en el DTO y es distinto al actual
    if (dto.documento && dto.documento !== socio.documento) {
      const existeDocumento = await this.socioRepository.findOneBy({
        documento: dto.documento,
      });
      if (existeDocumento) {
        throw new ConflictException(
          `El documento ${dto.documento} ya está registrado`,
        );
      }
    }

    // Solo verifica duplicados si el correo viene en el DTO y es distinto al actual
    if (dto.correo && dto.correo !== socio.correo) {
      const existeCorreo = await this.socioRepository.findOneBy({
        correo: dto.correo,
      });
      if (existeCorreo) {
        throw new ConflictException(
          `El correo ${dto.correo} ya está registrado`,
        );
      }
    }

    // Copia solo los campos enviados en el DTO sobre la entidad y conserva el resto
    Object.assign(socio, dto);

    // Persiste los cambios y devuelve el registro actualizado
    return await this.socioRepository.save(socio);
  }

  /**
   * Desactiva lógicamente un socio marcando `activo` en `false` sin eliminar el registro,
   * ya que se conserva el historial de membresías y reservas del socio.
   *
   * @param id Identificador del socio a desactivar.
   * @returns El socio con su estado actualizado a inactivo.
   */
  async desactivar(id: number): Promise<Socio> {
    // No se elimina el registro porque se conserva el historial de membresías y reservas del socio.
    const socio = await this.findOne(id);
    socio.activo = false;
    return await this.socioRepository.save(socio);
  }
}