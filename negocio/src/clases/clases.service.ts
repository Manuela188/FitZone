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
import { CreateClaseDto } from './dto/create-clase.dto';
import { UpdateClaseDto } from './dto/update-clase.dto';

// Permite utilizar este servicio en el controlador de clases.
// Aquí se encuentra la lógica para crear, consultar y actualizar clases,
// además de validar los horarios de los entrenadores.
@Injectable()
export class ClasesService {
  constructor(
    // Repositorio encargado de realizar las operaciones
    // sobre la entidad Clase en la base de datos.
    @InjectRepository(Clase)
    private readonly claseRepo: Repository<Clase>,

    // Repositorio utilizado para consultar la información
    // de los entrenadores asignados a las clases.
    @InjectRepository(Entrenador)
    private readonly entrenadorRepo: Repository<Entrenador>,
  ) {}

  // Registra una nueva clase en el sistema.
  async create(createDto: CreateClaseDto): Promise<Clase> {

    // Convierte las fechas recibidas en objetos Date
    // para poder compararlas y realizar validaciones.
    const inicio = new Date(createDto.fechaHoraInicio);
    const fin = new Date(createDto.fechaHoraFin);

    // Verifica que la clase tenga una duración válida.
    // La fecha de finalización debe ser posterior a la de inicio.
    if (fin <= inicio) {
      throw new BadRequestException(
        'El campo fechaHoraFin debe ser posterior al campo fechaHoraInicio.',
      );
    }

    // Busca al entrenador que se desea asignar a la clase.
    const entrenador = await this.entrenadorRepo.findOneBy({
      id: createDto.entrenadorId,
    });

    // Si el entrenador no existe, se genera un error 404.
    if (!entrenador) {
      throw new NotFoundException(
        `El entrenador con id ${createDto.entrenadorId} no fue encontrado.`,
      );
    }

    // Comprueba que el entrenador se encuentre activo.
    // Un entrenador inactivo no puede ser asignado a una nueva clase.
    if (!entrenador.activo) {
      throw new ConflictException(
        `El entrenador con id ${createDto.entrenadorId} se encuentra inactivo y no puede dictar clases.`,
      );
    }

    // Verifica que el entrenador no tenga otra clase
    // programada en el mismo horario.
    await this.validarCruceHorarioEntrenador(
      createDto.entrenadorId,
      inicio,
      fin,
    );

    // Crea una nueva instancia de clase con los datos recibidos.
    // Las fechas se guardan como objetos Date.
    const nuevaClase = this.claseRepo.create({
      ...createDto,
      fechaHoraInicio: inicio,
      fechaHoraFin: fin,
    });

    // Guarda la nueva clase en la base de datos
    // y devuelve el registro creado.
    return await this.claseRepo.save(nuevaClase);
  }

  // Consulta todas las clases registradas y permite aplicar
  // filtros opcionales según el tipo, entrenador y rango de fechas.
  async findAll(filtros?: {
    tipo?: string;
    entrenadorId?: number;
    desde?: string;
    hasta?: string;
  }): Promise<Clase[]> {

    // Construye una consulta sobre la entidad Clase.
    const query = this.claseRepo.createQueryBuilder('clase');

    // Si se especifica un tipo de clase, busca coincidencias
    // sin diferenciar entre mayúsculas y minúsculas.
    if (filtros?.tipo) {
      query.andWhere('LOWER(clase.tipo) LIKE LOWER(:tipo)', {
        // Permite buscar aunque el texto ingresado
        // sea solo una parte del tipo de clase.
        tipo: `%${filtros.tipo}%`,
      });
    }

    // Filtra las clases que pertenecen al entrenador indicado.
    if (filtros?.entrenadorId !== undefined) {
      query.andWhere('clase.entrenadorId = :entrenadorId', {
        entrenadorId: filtros.entrenadorId,
      });
    }

    // Si se indica una fecha inicial, muestra las clases
    // cuya fecha de inicio sea igual o posterior a ella.
    if (filtros?.desde) {
      query.andWhere('DATE(clase.fechaHoraInicio) >= :desde', {
        desde: filtros.desde,
      });
    }

    // Si se indica una fecha final, muestra las clases
    // cuya fecha de inicio sea igual o anterior a ella.
    if (filtros?.hasta) {
      query.andWhere('DATE(clase.fechaHoraInicio) <= :hasta', {
        hasta: filtros.hasta,
      });
    }

    // Ordena las clases desde la fecha más próxima
    // hasta la fecha más lejana.
    query.orderBy('clase.fechaHoraInicio', 'ASC');

    // Ejecuta la consulta y devuelve la lista de clases encontradas.
    return await query.getMany();
  }

  // Busca una clase específica utilizando su identificador.
  async findOne(id: number): Promise<Clase> {

    // Consulta la base de datos para encontrar la clase solicitada.
    const clase = await this.claseRepo.findOneBy({ id });

    // Si la clase no existe, se genera un error 404.
    if (!clase) {
      throw new NotFoundException(`La clase con id ${id} no fue encontrada.`);
    }

    // Devuelve la información de la clase encontrada.
    return clase;
  }

  // Actualiza los datos de una clase que ya se encuentra registrada.
  async update(id: number, updateDto: UpdateClaseDto): Promise<Clase> {

    // Busca la clase que se desea modificar.
    // Si no existe, findOne genera el error correspondiente.
    const clase = await this.findOne(id);

    // Determina el entrenador que tendrá la clase después de la actualización.
    // Si no se envía uno nuevo, se conserva el entrenador actual.
    const entrenadorIdFinal = updateDto.entrenadorId ?? clase.entrenadorId;

    // Obtiene la fecha de inicio que tendrá la clase.
    // Si no se envía una nueva fecha, conserva la que ya está registrada.
    const inicioFinal = updateDto.fechaHoraInicio
      ? new Date(updateDto.fechaHoraInicio)
      : new Date(clase.fechaHoraInicio);

    // Obtiene la fecha de finalización que tendrá la clase.
    // Si no se envía una nueva fecha, conserva la actual.
    const finFinal = updateDto.fechaHoraFin
      ? new Date(updateDto.fechaHoraFin)
      : new Date(clase.fechaHoraFin);

    // Verifica que el horario resultante de la actualización
    // sea válido y que la clase termine después de iniciar.
    if (finFinal <= inicioFinal) {
      throw new BadRequestException(
        'El campo fechaHoraFin debe ser posterior al campo fechaHoraInicio.',
      );
    }

    // Si se cambia el entrenador asignado, se verifica que exista.
    if (updateDto.entrenadorId) {
      const entrenador = await this.entrenadorRepo.findOneBy({
        id: updateDto.entrenadorId,
      });

      // Si el nuevo entrenador no está registrado, se genera un error 404.
      if (!entrenador) {
        throw new NotFoundException(
          `El entrenador con id ${updateDto.entrenadorId} no fue encontrado.`,
        );
      }

      // Comprueba que el nuevo entrenador esté activo.
      if (!entrenador.activo) {
        throw new ConflictException(
          `El entrenador con id ${updateDto.entrenadorId} se encuentra inactivo.`,
        );
      }
    }

    // Determina el estado que tendrá la clase después de la actualización.
    // Si no se envía un nuevo estado, se conserva el actual.
    const estadoFinal = updateDto.estado ?? clase.estado;

    // Si la clase no está cancelada, se comprueba que el entrenador
    // no tenga otra clase que se cruce con el horario actualizado.
    if (estadoFinal !== 'cancelada') {
      await this.validarCruceHorarioEntrenador(
        entrenadorIdFinal,
        inicioFinal,
        finFinal,
        id,
      );
    }

    // Actualiza las propiedades de la clase con los nuevos datos.
    // Los campos que no se envían conservan su valor anterior.
    Object.assign(clase, {
      ...updateDto,
      fechaHoraInicio: inicioFinal,
      fechaHoraFin: finFinal,
    });

    // Guarda los cambios en la base de datos
    // y devuelve la clase actualizada.
    return await this.claseRepo.save(clase);
  }

  // Comprueba que un entrenador no tenga dos clases
  // programadas en horarios que se superponen.
  // Este método es privado porque solo se utiliza dentro del servicio.
  private async validarCruceHorarioEntrenador(
    entrenadorId: number,
    inicio: Date,
    fin: Date,
    claseIdExcluir?: number,
  ): Promise<void> {

    // Construye una consulta para encontrar clases del mismo entrenador
    // que no estén canceladas y que coincidan con el horario solicitado.
    const query = this.claseRepo
      .createQueryBuilder('clase')
      .where('clase.entrenadorId = :entrenadorId', { entrenadorId })

      // Las clases canceladas no se consideran para validar cruces.
      .andWhere('clase.estado != :cancelada', { cancelada: 'cancelada' })

      // Comprueba si alguna clase comienza antes de que termine
      // el horario que se está intentando asignar.
      .andWhere('clase.fechaHoraInicio < :fin', { fin })

      // Comprueba si alguna clase termina después de que
      // comience el horario que se está intentando asignar.
      .andWhere('clase.fechaHoraFin > :inicio', { inicio });

    // Cuando se actualiza una clase, se excluye su propio ID
    // para evitar que se detecte a sí misma como un cruce de horario.
    if (claseIdExcluir !== undefined) {
      query.andWhere('clase.id != :claseIdExcluir', { claseIdExcluir });
    }

    // Busca una clase que cumpla con las condiciones anteriores.
    const claseCruce = await query.getOne();

    // Si se encuentra un cruce, se genera un error 409
    // indicando que el entrenador ya tiene una clase en ese horario.
    if (claseCruce) {
      throw new ConflictException(
        `El entrenador con id ${entrenadorId} ya tiene una clase programada en ese horario (clase id ${claseCruce.id}).`,
      );
    }
  }
}