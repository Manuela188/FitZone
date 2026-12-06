import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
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
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlanesService } from './planes.service';

/**
 * Controlador REST encargado de exponer los endpoints del recurso `planes` y su documentación Swagger.
 */
@ApiTags('Planes')
@Controller('planes')
export class PlanesController {
  constructor(private readonly planesService: PlanesService) {}

  /**
   * Crea un plan nuevo (HTTP 201).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo plan' })
  @ApiResponse({ status: 201, description: 'Plan creado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 409, description: 'Ya existe un plan con ese nombre.' })
  create(@Body() dto: CreatePlanDto) {
    return this.planesService.create(dto);
  }

  /**
   * Lista todos los planes con filtros opcionales `tipo` y `activo` (validado con ParseBoolPipe).
   */
  @Get()
  @ApiOperation({ summary: 'Listar planes con filtros opcionales por tipo y estado activo' })
  @ApiQuery({
    name: 'tipo',
    required: false,
    enum: ['mensual', 'trimestral', 'anual'],
    description: 'Filtra planes por tipo.',
  })
  @ApiQuery({
    name: 'activo',
    required: false,
    type: Boolean,
    description: 'Filtra planes activos (true) o inactivos (false).',
  })
  @ApiResponse({ status: 200, description: 'Listado de planes obtenido correctamente.' })
  @ApiResponse({ status: 400, description: 'Parámetros de consulta inválidos.' })
  findAll(
    @Query('tipo') tipo?: string,
    @Query('activo', new ParseBoolPipe({ optional: true })) activo?: boolean,
  ) {
    return this.planesService.findAll(tipo, activo);
  }

  /**
   * Obtiene un plan por su ID numérico (validado con ParseIntPipe).
   */
  @Get(':id')
  @ApiOperation({ summary: 'Consultar un plan por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan encontrado.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.planesService.findOne(id);
  }

  /**
   * Actualiza parcialmente los campos de un plan por ID.
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar parcialmente un plan existente' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos.' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  @ApiResponse({ status: 409, description: 'El nombre del plan ya está en uso.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlanDto,
  ) {
    return this.planesService.update(id, dto);
  }

  /**
   * Desactiva lógicamente un plan estableciendo `activo: false`.
   */
  @Patch(':id/desactivar')
  @ApiOperation({ summary: 'Desactivar lógicamente un plan (activo: false)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.planesService.desactivar(id);
  }
}