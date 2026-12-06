import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { CreateMembresiaDto } from './dto/create-membresia.dto';
import { ESTADOS_MEMBRESIA } from './entities/membresia.entity';
import { MembresiasService } from './membresias.service';

/**
 * Controlador REST para la gestión de membresías de socios.
 */
@ApiTags('Membresías')
@Controller('membresias')
export class MembresiasController {
  constructor(private readonly membresiasService: MembresiasService) {}

  /**
   * Compra una nueva membresía para un socio y un plan (HTTP 201).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Comprar una nueva membresía' })
  @ApiResponse({ status: 201, description: 'Membresía creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos o formato de fecha inválidos.' })
  @ApiResponse({ status: 404, description: 'Socio o plan no encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'Socio/plan inactivo o cruce de fechas con membresía vigente.',
  })
  create(@Body() dto: CreateMembresiaDto) {
    return this.membresiasService.create(dto);
  }

  /**
   * Renueva una membresía existente creando una nueva con el mismo plan (HTTP 201).
   */
  @Post(':id/renovar')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Renovar una membresía existente con el mismo plan' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía a renovar' })
  @ApiResponse({ status: 201, description: 'Membresía renovada exitosamente.' })
  @ApiResponse({ status: 404, description: 'Membresía, socio o plan no encontrado.' })
  @ApiResponse({ status: 409, description: 'Conflicto de vigencia o entidad inactiva.' })
  renovar(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.renovar(id);
  }

  /**
   * Lista membresías con filtros opcionales por socioId y estado.
   */
  @Get()
  @ApiOperation({ summary: 'Listar membresías filtradas opcionalmente por socioId y estado' })
  @ApiQuery({
    name: 'socioId',
    required: false,
    type: Number,
    description: 'Filtra membresías por ID del socio',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: ESTADOS_MEMBRESIA,
    description: 'Filtra membresías por estado (vigente, vencida, cancelada)',
  })
  @ApiResponse({ status: 200, description: 'Listado de membresías obtenido.' })
  @ApiResponse({ status: 400, description: 'Parámetros de consulta inválidos.' })
  findAll(
    @Query('socioId', new ParseIntPipe({ optional: true })) socioId?: number,
    @Query('estado') estado?: string,
  ) {
    return this.membresiasService.findAll(socioId, estado);
  }

  /**
   * Consulta una membresía por su ID.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Consultar una membresía por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía' })
  @ApiResponse({ status: 200, description: 'Membresía encontrada.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 404, description: 'No existe una membresía con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.findOne(id);
  }

  /**
   * Cancela una membresía cambiando su estado a cancelada.
   */
  @Patch(':id/cancelar')
  @ApiOperation({ summary: 'Cancelar una membresía (estado = cancelada)' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía' })
  @ApiResponse({ status: 200, description: 'Membresía cancelada correctamente.' })
  @ApiResponse({ status: 404, description: 'No existe una membresía con el ID indicado.' })
  @ApiResponse({ status: 409, description: 'La membresía ya estaba cancelada.' })
  cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.cancelar(id);
  }
}
