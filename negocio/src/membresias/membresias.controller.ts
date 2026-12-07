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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Rol } from '../auth/roles/rol.enum';
import { CreateMembresiaDto } from './dto/create-membresia.dto';
import { ESTADOS_MEMBRESIA } from './entities/membresia.entity';
import { MembresiasService } from './membresias.service';

/**
 * Controlador REST para la gestión de membresías de socios bajo `/membresias`.
 * Protegido con autenticación JWT y control de acceso basado en roles (`RolesGuard`).
 */
@ApiTags('Membresías')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('membresias')
export class MembresiasController {
  constructor(private readonly membresiasService: MembresiasService) {}

  /**
   * Registra la compra de una nueva membresía para un socio y un plan (HTTP 201).
   * Restringido al rol ADMIN.
   */
  @Post()
  @Roles(Rol.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Comprar una nueva membresía (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Membresía creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos o formato de fecha inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Socio o plan no encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'Socio/plan inactivo o cruce de fechas con membresía vigente.',
  })
  create(@Body() dto: CreateMembresiaDto) {
    return this.membresiasService.create(dto);
  }

  /**
   * Renueva una membresía existente generando una nueva con el mismo plan (HTTP 201).
   * Restringido al rol ADMIN.
   */
  @Post(':id/renovar')
  @Roles(Rol.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Renovar una membresía existente con el mismo plan (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía a renovar' })
  @ApiResponse({ status: 201, description: 'Membresía renovada exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Membresía, socio o plan no encontrado.' })
  @ApiResponse({ status: 409, description: 'Conflicto de vigencia o entidad inactiva.' })
  renovar(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.renovar(id);
  }

  /**
   * Lista membresías con filtros opcionales por `socioId` y `estado`.
   * Accesible para ADMIN y SOCIO.
   */
  @Get()
  @Roles(Rol.ADMIN, Rol.SOCIO)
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
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  findAll(
    @Query('socioId', new ParseIntPipe({ optional: true })) socioId?: number,
    @Query('estado') estado?: string,
  ) {
    return this.membresiasService.findAll(socioId, estado);
  }

  /**
   * Consulta una membresía específica por su ID numérico.
   * Accesible para ADMIN y SOCIO.
   */
  @Get(':id')
  @Roles(Rol.ADMIN, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar una membresía por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía' })
  @ApiResponse({ status: 200, description: 'Membresía encontrada.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe una membresía con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.findOne(id);
  }

  /**
   * Cancela una membresía cambiando su estado a `cancelada`.
   * Restringido al rol ADMIN.
   */
  @Patch(':id/cancelar')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Cancelar una membresía (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la membresía' })
  @ApiResponse({ status: 200, description: 'Membresía cancelada correctamente.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe una membresía con el ID indicado.' })
  @ApiResponse({ status: 409, description: 'La membresía ya estaba cancelada.' })
  cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.membresiasService.cancelar(id);
  }
}