import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSocioDto } from './dto/create-socio.dto';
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
}