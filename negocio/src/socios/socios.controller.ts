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
import { CreateSocioDto } from './dto/create-socio.dto';
import { UpdateSocioDto } from './dto/update-socio.dto';
import { SociosService } from './socios.service';

/**
 * Controlador REST encargado de exponer los endpoints para gestionar socios en FitZone.
 */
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
  create(@Body() dto: CreateSocioDto) {
    return this.sociosService.create(dto);
  }

  /**
   * Lista los socios registrados, permitiendo filtrar opcionalmente por estado `activo`.
   *
   * @param activo Filtro opcional (`true` o `false`) enviado por query param.
   * @returns Listado de socios con estado HTTP 200.
   */
  @Get()
  findAll(@Query('activo') activo?: string) {
    // Convierte el query string a booleano solo cuando se envía explícitamente
    const filtroActivo =
      activo === undefined ? undefined : activo === 'true';
    return this.sociosService.findAll(filtroActivo);
  }

  /**
   * Consulta un socio específico por su identificador numérico.
   *
   * @param id Identificador del socio.
   * @returns Socio encontrado con estado HTTP 200.
   */
  @Get(':id')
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
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.sociosService.desactivar(id);
  }
}