import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EntrenadoresService } from './entrenadores.service';
import { CreateEntrenadorDto } from './dto/create-entrenador.dto';
import { UpdateEntrenadorDto } from './dto/update-entrenador.dto';

// Agrupa los endpoints relacionados con la gestión de entrenadores.
// Todas las rutas de este controlador comienzan con /entrenadores.
@ApiTags('Entrenadores')
@Controller('entrenadores')
export class EntrenadoresController {

  // Se inyecta el servicio encargado de realizar las operaciones
  // de registro, consulta, actualización y desactivación de entrenadores.
  constructor(private readonly entrenadoresService: EntrenadoresService) {}

  // Endpoint para registrar un nuevo entrenador.
  // Recibe los datos del cuerpo de la petición y los envía al servicio.
  @Post()
  // El registro de entrenadores está destinado al administrador.
  // La autenticación de este endpoint depende de la configuración del sistema.
  @ApiOperation({ summary: 'Registrar un nuevo entrenador ' })
  @ApiResponse({ status: 201, description: 'Entrenador creado exitosamente ' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 409, description: 'El correo o usuarioid ingresados ya se encuentran registrados' })
  create(@Body() createDto: CreateEntrenadorDto) {
    return this.entrenadoresService.create(createDto);
  }

  // Endpoint para consultar la lista de entrenadores.
  // Permite filtrar los resultados por especialidad y estado de actividad.
  @Get()
  @ApiOperation({ summary: 'Listar entrenadores con filtros opcionales' })
  @ApiQuery({ name: 'especialidad', required: false, example: 'Spinning' })
  @ApiQuery({ name: 'activo', required: false, example: 'true' })
  @ApiResponse({ status: 200, description: 'Lista de entrenadores.' })
  findAll(
    @Query('especialidad') especialidad?: string,
    @Query('activo') activo?: string,
  ) {
    // Convierte el valor del filtro activo, que llega como texto,
    // a un booleano para facilitar su manejo en el servicio.
    // Si no se envía el filtro, se mantiene como undefined.
    const activoBool =
      activo === undefined ? undefined : activo.toLowerCase() === 'true';

    // Envía los filtros al servicio para obtener los entrenadores
    // que cumplen con las condiciones indicadas.
    return this.entrenadoresService.findAll({
      especialidad,
      activo: activoBool,
    });
  }

  // Endpoint para consultar un entrenador específico mediante su ID.
  @Get(':id')
  @ApiOperation({ summary: 'Consultar un entrenador por id' })
  @ApiParam({ name: 'id', description: 'ID numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador encontrado.' })
  @ApiResponse({ status: 404, description: 'Entrenador no encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipe verifica que el ID recibido sea un número entero
    // antes de enviarlo al servicio.
    return this.entrenadoresService.findOne(id);
  }

  // Endpoint para actualizar parcialmente la información de un entrenador.
  // Solo se modifican los campos que se envían en la petición.
  @Patch(':id')
  // La actualización está destinada al administrador.
  // La autenticación de este endpoint depende de la configuración del sistema.
  @ApiOperation({ summary: 'Actualizar parcialmente un entrenador ' })
  @ApiParam({ name: 'id', description: 'id numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador actualizado' })
  @ApiResponse({ status: 404, description: 'El entrenador no se encontró' })
  @ApiResponse({ status: 409, description: 'Este correo o usuarioId ya se encuentran registrados' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateEntrenadorDto,
  ) {
    // Envía el ID del entrenador y los datos que se desean modificar
    // al servicio encargado de realizar la actualización.
    return this.entrenadoresService.update(id, updateDto);
  }

  // Endpoint para desactivar un entrenador sin eliminarlo del sistema.
  @Patch(':id/desactivar')
  // La desactivación está destinada al administrador.
  // La autenticación de este endpoint depende de la configuración del sistema.
  @ApiOperation({ summary: 'Desactivar un entrenador ' })
  @ApiParam({ name: 'id', description: 'id numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador desactivado' })
  @ApiResponse({ status: 404, description: 'l entrenador no se encontró' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    // Envía el ID al servicio para cambiar el estado del entrenador
    // a inactivo, conservando su información registrada.
    return this.entrenadoresService.desactivar(id);
  }
}