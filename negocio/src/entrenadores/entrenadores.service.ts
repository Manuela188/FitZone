import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entrenador } from './entities/entrenador.entity';
import { CreateEntrenadorDto } from './dto/create-entrenador.dto';
import { UpdateEntrenadorDto } from './dto/update-entrenador.dto';

// Permite utilizar este servicio en otras partes de la aplicación
// mediante el sistema de inyección de dependencias de NestJS
//contiene la lógica que permite registrar, consultar, actualizar y desactivar entrenadores
@Injectable()
export class EntrenadoresService {
  constructor(
    // Se inyecta el repositorio de Entrenador para realizar
    // las operaciones necesarias sobre la base de datos.
    @InjectRepository(Entrenador)
    private readonly entrenadorRepo: Repository<Entrenador>,
  ) {}

  // Registra un nuevo entrenador en la base de datos.
  async create(createDto: CreateEntrenadorDto): Promise<Entrenador> {

    // Comprueba si el correo enviado ya está registrado
    // por otro entrenador para evitar que se repita.
    const correoExiste = await this.entrenadorRepo.findOneBy({
      correo: createDto.correo,
    });
    if (correoExiste) {
      // Si el correo ya existe, se genera un error 409
      // indicando que hay un conflicto con el registro.
      throw new ConflictException(
        `El campo correo '${createDto.correo}' ya está registrado para otro entrenador `,
      );
    }

    // Verifica que el usuarioId no esté asociado
    // previamente a otro entrenador.
    const usuarioVinculado = await this.entrenadorRepo.findOneBy({
      usuarioId: createDto.usuarioId,
    });
    if (usuarioVinculado) {
      // Evita que un mismo usuario tenga más de un registro
      // como entrenador dentro del sistema.
      throw new ConflictException(
        `El campo usuarioId ${createDto.usuarioId} ya está asociado a otro entrenador`,
      );
    }

    // Crea una nueva instancia de entrenador con los datos recibidos.
    const nuevoEntrenador = this.entrenadorRepo.create(createDto);

    // Guarda el nuevo entrenador en la base de datos
    // y devuelve el registro creado.
    return await this.entrenadorRepo.save(nuevoEntrenador);
  }

  // Obtiene la lista de entrenadores y permite aplicar filtros opcionales
  // por especialidad y por estado de actividad.
  async findAll(filtros?: {
    especialidad?: string;
    activo?: boolean;
  }): Promise<Entrenador[]> {

    // Construye una consulta sobre la tabla de entrenadores.
    const query = this.entrenadorRepo.createQueryBuilder('entrenador');

    // Si se envía una especialidad, busca entrenadores que coincidan
    // con el texto indicado, sin diferenciar entre mayúsculas y minúsculas.
    if (filtros?.especialidad) {
      query.andWhere('LOWER(entrenador.especialidad) LIKE LOWER(:especialidad)', {
        // Los porcentajes permiten encontrar coincidencias
        // aunque el texto buscado sea solo una parte de la especialidad.
        especialidad: `%${filtros.especialidad}%`,
      });
    }

    // Si se especifica el estado de actividad, filtra los resultados
    // para mostrar únicamente entrenadores activos o inactivos.
    if (filtros?.activo !== undefined) {
      query.andWhere('entrenador.activo = :activo', {
        activo: filtros.activo,
      });
    }

    // Ejecuta la consulta y devuelve los entrenadores encontrados.
    return await query.getMany();
  }

  // Busca un entrenador específico utilizando su identificador.
  async findOne(id: number): Promise<Entrenador> {

    // Consulta la base de datos para encontrar el entrenador con el ID recibido.
    const entrenador = await this.entrenadorRepo.findOneBy({ id });

    // Si no existe un registro con ese ID, se genera un error 404.
    if (!entrenador) {
      throw new NotFoundException(
        `El entrenador con id ${id} no se encontro en la base de datos`,
      );
    }

    // Devuelve la información del entrenador encontrado.
    return entrenador;
  }

  // Actualiza la información de un entrenador existente.
  async update(
    id: number,
    updateDto: UpdateEntrenadorDto,
  ): Promise<Entrenador> {

    // Busca primero el entrenador que se desea modificar.
    // Si no existe, el método findOne genera el error correspondiente.
    const entrenador = await this.findOne(id);

    // Si se envía un correo diferente al que tiene actualmente,
    // se comprueba que no esté registrado por otro entrenador.
    if (updateDto.correo && updateDto.correo !== entrenador.correo) {
      const correoExiste = await this.entrenadorRepo.findOneBy({
        correo: updateDto.correo,
      });
      if (correoExiste) {
        // Impide actualizar el correo si ya pertenece a otro entrenador.
        throw new ConflictException(
          `El campo correo '${updateDto.correo}' ya está registrado para otro entrenador.`,
        );
      }
    }

    // Si se modifica el usuarioId, verifica que no esté vinculado
    // a otro entrenador diferente.
    if (updateDto.usuarioId && updateDto.usuarioId !== entrenador.usuarioId) {
      const usuarioVinculado = await this.entrenadorRepo.findOneBy({
        usuarioId: updateDto.usuarioId,
      });
      if (usuarioVinculado) {
        // Evita que el mismo usuario quede asociado a varios entrenadores.
        throw new ConflictException(
          `El campo usuarioId ${updateDto.usuarioId} ya lo tiene otro entrenador`,
        );
      }
    }

    // Actualiza únicamente las propiedades que vienen en el DTO,
    // conservando los valores de los campos que no fueron enviados.
    Object.assign(entrenador, updateDto);

    // Guarda los cambios realizados y devuelve el entrenador actualizado.
    return await this.entrenadorRepo.save(entrenador);
  }

  // Desactiva un entrenador sin eliminar su registro de la base de datos.
  async desactivar(id: number): Promise<Entrenador> {

    // Busca el entrenador antes de modificar su estado.
    const entrenador = await this.findOne(id);

    // Cambia su estado a false para indicar que ya no está activo.
    entrenador.activo = false;

    // Guarda el cambio en la base de datos y devuelve el registro actualizado.
    return await this.entrenadorRepo.save(entrenador);
  }
}