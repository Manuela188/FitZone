import {
  BadRequestException,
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
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';

// Agrupa los endpoints de reservas bajo la categoría "Reservas" en Swagger.
@ApiTags('Reservas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
// Define la ruta base para todas las operaciones de este controlador.
@Controller('reservas')
export class ReservasController {
  // Inyecta el servicio encargado de realizar las operaciones y aplicar las reglas de negocio de las reservas.
  constructor(private readonly reservasService: ReservasService) {}

  // Crea una nueva reserva para un socio en una clase.
  @Post()
  @Roles(Rol.ADMIN, Rol.SOCIO)
  @ApiOperation({ summary: 'Reservar un cupo en una clase (ADMIN o SOCIO)' })
  @ApiResponse({ status: 201, description: 'Reserva creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Socio o clase no encontrada.' })
  @ApiResponse({
    status: 409,
    description:
      'Regla de negocio violada (cupo lleno, sin membresía vigente, límite semanal o cruce de horario).',
  })
  create(@Body() createDto: CreateReservaDto) {
    // Envía los datos recibidos al servicio para validar y registrar la reserva.
    return this.reservasService.create(createDto);
  }

  // Consulta todas las reservas, permitiendo filtrar los resultados.
  @Get()
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Listar reservas con filtros opcionales' })
  @ApiQuery({ name: 'socioId', required: false, example: 1 })
  @ApiQuery({ name: 'claseId', required: false, example: 1 })
  @ApiQuery({ name: 'estado', required: false, example: 'reservada' })
  @ApiResponse({ status: 200, description: 'Listado de reservas.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  findAll(
    @Query('socioId') socioId?: string,
    @Query('claseId') claseId?: string,
    @Query('estado') estado?: string,
  ) {
    // Convierte el identificador del socio a número y valida que sea numérico.
    let socioIdNum: number | undefined;
    if (socioId !== undefined) {
      socioIdNum = Number(socioId);
      if (Number.isNaN(socioIdNum)) {
        throw new BadRequestException(
          'El parámetro socioId debe ser un número entero.',
        );
      }
    }

    // Convierte el identificador de la clase a número y valida que sea numérico.
    let claseIdNum: number | undefined;
    if (claseId !== undefined) {
      claseIdNum = Number(claseId);
      if (Number.isNaN(claseIdNum)) {
        throw new BadRequestException(
          'El parámetro claseId debe ser un número entero.',
        );
      }
    }

    // Envía los filtros al servicio para obtener las reservas correspondientes.
    return this.reservasService.findAll({
      socioId: socioIdNum,
      claseId: claseIdNum,
      estado,
    });
  }

  // Busca una reserva específica utilizando su identificador.
  @Get(':id')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar detalle de una reserva por ID' })
  @ApiParam({ name: 'id', description: 'ID numérico de la reserva' })
  @ApiResponse({ status: 200, description: 'Reserva encontrada.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 404, description: 'Reserva no encontrada.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipe convierte el ID a entero antes de enviarlo al servicio.
    return this.reservasService.findOne(id);
  }

  // Permite cancelar una reserva existente.
  @Patch(':id/cancelar')
  @Roles(Rol.ADMIN, Rol.SOCIO)
  @ApiOperation({
    summary: 'Cancelar una reserva (mínimo 2 horas antes de la clase)',
  })
  @ApiParam({ name: 'id', description: 'ID numérico de la reserva' })
  @ApiResponse({ status: 200, description: 'Reserva cancelada exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Reserva no encontrada.' })
  @ApiResponse({
    status: 409,
    description: 'Cancelación tardía (menos de 2 horas) o reserva ya cancelada.',
  })
  cancelar(@Param('id', ParseIntPipe) id: number) {
    // Delega al servicio la validación del tiempo de cancelación y la actualización de la reserva.
    return this.reservasService.cancelar(id);
  }
}