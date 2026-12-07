import {
  Body,
  Controller,
  Get,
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
import { EntrenadoresService } from './entrenadores.service';
import { CreateEntrenadorDto } from './dto/create-entrenador.dto';
import { UpdateEntrenadorDto } from './dto/update-entrenador.dto';

// Agrupa los endpoints relacionados con la gestión de entrenadores.
// Todas las rutas de este controlador comienzan con /entrenadores.
@ApiTags('Entrenadores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('entrenadores')
export class EntrenadoresController {
  // Se inyecta el servicio encargado de realizar las operaciones
  // de registro, consulta, actualización y desactivación de entrenadores.
  constructor(private readonly entrenadoresService: EntrenadoresService) {}

  // Endpoint para registrar un nuevo entrenador.
  // Recibe los datos del cuerpo de la petición y los envía al servicio.
  @Post()
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Registrar un nuevo entrenador (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Entrenador creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente)' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos)' })
  @ApiResponse({ status: 409, description: 'El correo o usuarioId ingresados ya se encuentran registrados' })
  create(@Body() createDto: CreateEntrenadorDto) {
    return this.entrenadoresService.create(createDto);
  }

  // Endpoint para consultar la lista de entrenadores.
  // Permite filtrar los resultados por especialidad y estado de actividad.
  @Get()
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Listar entrenadores con filtros opcionales' })
  @ApiQuery({ name: 'especialidad', required: false, example: 'Spinning' })
  @ApiQuery({ name: 'activo', required: false, example: 'true' })
  @ApiResponse({ status: 200, description: 'Lista de entrenadores.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente)' })
  findAll(
    @Query('especialidad') especialidad?: string,
    @Query('activo') activo?: string,
  ) {
    const activoBool =
      activo === undefined ? undefined : activo.toLowerCase() === 'true';

    return this.entrenadoresService.findAll({
      especialidad,
      activo: activoBool,
    });
  }

  // Endpoint para consultar un entrenador específico mediante su ID.
  @Get(':id')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar un entrenador por id' })
  @ApiParam({ name: 'id', description: 'ID numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador encontrado.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente)' })
  @ApiResponse({ status: 404, description: 'Entrenador no encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.entrenadoresService.findOne(id);
  }

  // Endpoint para actualizar parcialmente la información de un entrenador.
  // Solo se modifican los campos que se envían en la petición.
  @Patch(':id')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Actualizar parcialmente un entrenador (Solo ADMIN)' })
  @ApiParam({ name: 'id', description: 'id numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador actualizado' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente)' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos)' })
  @ApiResponse({ status: 404, description: 'El entrenador no se encontró' })
  @ApiResponse({ status: 409, description: 'Este correo o usuarioId ya se encuentran registrados' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateEntrenadorDto,
  ) {
    return this.entrenadoresService.update(id, updateDto);
  }

  // Endpoint para desactivar un entrenador sin eliminarlo del sistema.
  @Patch(':id/desactivar')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Desactivar un entrenador (Solo ADMIN)' })
  @ApiParam({ name: 'id', description: 'id numérico del entrenador' })
  @ApiResponse({ status: 200, description: 'Entrenador desactivado' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente)' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos)' })
  @ApiResponse({ status: 404, description: 'El entrenador no se encontró' })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.entrenadoresService.desactivar(id);
  }
}