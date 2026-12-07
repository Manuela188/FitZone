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
  Req,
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
import { ClasesService } from './clases.service';
import { CreateClaseDto } from './dto/create-clase.dto';
import { UpdateClaseDto } from './dto/update-clase.dto';

@ApiTags('Clases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('clases')
export class ClasesController {
  constructor(private readonly clasesService: ClasesService) {}

  @Post()
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Crear una nueva clase (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Clase creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos o rango horario inválido.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Entrenador no encontrado.' })
  @ApiResponse({ status: 409, description: 'Cruce de horario del entrenador.' })
  create(@Body() createDto: CreateClaseDto, @Req() req: any) {
    return this.clasesService.create(createDto, req.user);
  }

  @Get()
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Listar clases con filtros por tipo, entrenador y fechas' })
  @ApiQuery({ name: 'tipo', required: false, example: 'spinning' })
  @ApiQuery({ name: 'entrenadorId', required: false, example: 1 })
  @ApiQuery({ name: 'desde', required: false, example: '2026-12-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-12-31' })
  @ApiResponse({ status: 200, description: 'Listado de clases.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  findAll(
    @Query('tipo') tipo?: string,
    @Query('entrenadorId') entrenadorId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    let entrenadorIdNum: number | undefined;
    if (entrenadorId !== undefined) {
      entrenadorIdNum = Number(entrenadorId);
      if (Number.isNaN(entrenadorIdNum)) {
        throw new BadRequestException(
          'El parámetro entrenadorId debe ser un número entero.',
        );
      }
    }

    return this.clasesService.findAll({
      tipo,
      entrenadorId: entrenadorIdNum,
      desde,
      hasta,
    });
  }

  @Get(':id')
  @Roles(Rol.ADMIN, Rol.ENTRENADOR, Rol.SOCIO)
  @ApiOperation({ summary: 'Consultar detalle de una clase por ID' })
  @ApiParam({ name: 'id', description: 'ID numérico de la clase' })
  @ApiResponse({ status: 200, description: 'Clase encontrada.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 404, description: 'Clase no encontrada.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clasesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Actualizar parcialmente una clase (Solo ADMIN)' })
  @ApiParam({ name: 'id', description: 'ID numérico de la clase' })
  @ApiResponse({ status: 200, description: 'Clase actualizada.' })
  @ApiResponse({ status: 401, description: 'No autorizado (token inválido o ausente).' })
  @ApiResponse({ status: 403, description: 'Prohibido (rol sin permisos).' })
  @ApiResponse({ status: 404, description: 'Clase o entrenador no encontrado.' })
  @ApiResponse({ status: 409, description: 'Cruce de horario del entrenador.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateClaseDto,
    @Req() req: any,
  ) {
    return this.clasesService.update(id, updateDto, req.user);
  }
}