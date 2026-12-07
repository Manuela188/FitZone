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
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PlanesService } from './planes.service';

/**
 * Controlador REST encargado de exponer los endpoints de gestión de planes.
 * Aplica autenticación JWT y validación de roles en todos los endpoints bajo `/planes`.
 */
@ApiTags('Planes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('planes')
export class PlanesController {
  constructor(private readonly planesService: PlanesService) {}

  /**
   * Crea un nuevo plan en el sistema (HTTP 201).
   * Restringido al rol ADMIN para evitar que otros roles (como SOCIO) creen planes.
   */
  @Post()
  @Roles(Rol.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo plan (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Plan creado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 409, description: 'Ya existe un plan con ese nombre.' })
  create(@Body() dto: CreatePlanDto) {
    return this.planesService.create(dto);
  }

  /**
   * Lista los planes disponibles con filtros opcionales por `tipo` y `activo`.
   * Accesible para ADMIN, ENTRENADOR y SOCIO según la matriz de permisos.
   */
  @Get()
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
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
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  findAll(
    @Query('tipo') tipo?: string,
    @Query('activo', new ParseBoolPipe({ optional: true })) activo?: boolean,
  ) {
    return this.planesService.findAll(tipo, activo);
  }

  /**
   * Consulta el detalle de un plan por su identificador numérico.
   * Accesible para ADMIN, ENTRENADOR y SOCIO.
   */
  @Get(':id')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar un plan por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan encontrado.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.planesService.findOne(id);
  }

  /**
   * Actualiza parcialmente un plan existente por ID.
   * Restringido al rol ADMIN.
   */
  @Patch(':id')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Actualizar parcialmente un plan existente (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  @ApiResponse({ status: 409, description: 'El nombre del plan ya está en uso.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlanDto,
  ) {
    return this.planesService.update(id, dto);
  }

  /**
   * Desactiva lógicamente un plan marcándolo como inactivo (`activo: false`).
   * Restringido al rol ADMIN.
   */
  @Patch(':id/desactivar')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Desactivar lógicamente un plan (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del plan' })
  @ApiResponse({ status: 200, description: 'Plan desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el plan con el ID indicado.' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.planesService.desactivar(id);
  }
}