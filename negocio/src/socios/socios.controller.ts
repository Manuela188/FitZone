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
import { CreateSocioDto } from './dto/create-socio.dto';
import { UpdateSocioDto } from './dto/update-socio.dto';
import { SociosService } from './socios.service';

/**
 * Controlador REST encargado de exponer los endpoints para gestionar socios en FitZone.
 */
@ApiTags('Socios')
@Controller('socios')
export class SociosController {
  /**
   * Inyecta el servicio de socios para delegar las operaciones de negocio.
   *
   * @param sociosService Servicio con la lógica de socios.
   */
  constructor(private readonly sociosService: SociosService) {}

  /**
   * Registra un nuevo socio en el sistema.
   *
   * @param dto Datos del socio a crear.
   * @returns Socio creado con estado HTTP 201.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un nuevo socio' })
  @ApiResponse({ status: 201, description: 'Socio creado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 409, description: 'El documento ya está registrado.' })
  create(@Body() dto: CreateSocioDto) {
    return this.sociosService.create(dto);
  }

  /**
   * Lista los socios registrados; Nest convierte y valida `activo` como booleano opcional (`400` si es inválido).
   *
   * @param activo Filtro opcional (`true` o `false`) validado por `ParseBoolPipe`.
   * @returns Listado de socios con estado HTTP 200.
   */
  @Get()
  @ApiOperation({ summary: 'Listar socios registrados (opcionalmente filtrados por estado activo)' })
  @ApiQuery({
    name: 'activo',
    required: false,
    type: Boolean,
    description: 'Filtra socios activos (true) o inactivos (false).',
  })
  @ApiResponse({ status: 200, description: 'Listado de socios obtenido correctamente.' })
  @ApiResponse({ status: 400, description: 'El parámetro query activo no es un booleano válido.' })
  findAll(
    @Query('activo', new ParseBoolPipe({ optional: true })) activo?: boolean,
  ) {
    return this.sociosService.findAll(activo);
  }

  /**
   * Consulta un socio específico por su identificador numérico.
   *
   * @param id Identificador del socio.
   * @returns Socio encontrado con estado HTTP 200.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Consultar un socio por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio encontrado.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sociosService.findOne(id);
  }

  /**
   * Actualiza parcialmente los datos de un socio existente.
   *
   * @param id Identificador del socio a modificar.
   * @param dto Campos parciales a actualizar.
   * @returns Socio actualizado con estado HTTP 200.
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar parcialmente los datos de un socio' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio actualizado correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos.' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSocioDto,
  ) {
    return this.sociosService.update(id, dto);
  }

  /**
   * Desactiva lógicamente un socio marcándolo como inactivo (`activo: false`).
   *
   * @param id Identificador del socio a desactivar.
   * @returns Socio desactivado con estado HTTP 200.
   */
  @Patch(':id/desactivar')
  @ApiOperation({ summary: 'Desactivar lógicamente un socio (activo: false)' })
  @ApiParam({ name: 'id', type: Number, description: 'Identificador numérico del socio' })
  @ApiResponse({ status: 200, description: 'Socio desactivado correctamente.' })
  @ApiResponse({ status: 400, description: 'El ID debe ser un número entero.' })
  @ApiResponse({ status: 404, description: 'No existe el socio con el ID indicado.' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.sociosService.desactivar(id);
  }
}