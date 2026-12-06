import { ConflictException, Injectable } from '@nestjs/common';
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
}