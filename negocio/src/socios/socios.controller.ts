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
import { CreateSocioDto } from './dto/create-socio.dto';
import { UpdateSocioDto } from './dto/update-socio.dto';
import { SociosService } from './socios.service';

/**
 * Controlador REST encargado de gestionar los socios de FitZone bajo `/socios`.
 * Requiere token JWT válido y evalúa permisos mediante `RolesGuard` y `@Roles(...)`.
 */
@ApiTags('Socios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('socios')
export class SociosController {
  constructor(private readonly sociosService: SociosService) {}

  /**
   * Registra un nuevo socio en el sistema (HTTP 201).
   * Restringido al rol ADMIN.
   */
  @Post()
  @Roles(Rol.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un nuevo socio (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Socio creado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 409, description: 'El documento ya está registrado.' })
  create(@Body() dto: CreateSocioDto) {
    return this.sociosService.create(dto);
  }

  /**
   * Lista los socios registrados, con filtro opcional `activo` (`true` o `false`).
   * Restringido al rol ADMIN.
   */
  @Get()
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Listar socios registrados (Solo ADMIN)' })
  @ApiQuery({
    name: 'activo',
    required: false,
    type: Boolean,
    description: 'Filtra socios activos (true) o inactivos (false).',
  })
  @ApiResponse({ status: 200, description: 'Listado de socios obtenido correctamente.' })
  @ApiResponse({ status: 400, description: 'El parámetro query activo no es un booleano válido.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  findAll(
    @Query('activo', new ParseBoolPipe({ optional: true })) activo?: boolean,
  ) {
    return this.sociosService.findAll(activo);
  }

  /**
   * Consulta la información de un socio específico por su ID numérico.
   * Permitido para ADMIN, ENTRENADOR y SOCIO según los flujos del sistema.
   */
  @Get(':id')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar un socio por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio encontrado.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sociosService.findOne(id);
  }

  /**
   * Actualiza parcialmente los datos de un socio existente.
   * Restringido al rol ADMIN.
   */
  @Patch(':id')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Actualizar parcialmente los datos de un socio (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSocioDto,
  ) {
    return this.sociosService.update(id, dto);
  }

  /**
   * Desactiva lógicamente un socio estableciendo `activo: false`.
   * Restringido al rol ADMIN.
   */
  @Patch(':id/desactivar')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Desactivar lógicamente un socio (Solo ADMIN)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.sociosService.desactivar(id);
  }
}