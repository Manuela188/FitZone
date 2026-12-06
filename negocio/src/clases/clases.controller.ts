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
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ClasesService } from './clases.service';
import { CreateClaseDto } from './dto/create-clase.dto';
import { UpdateClaseDto } from './dto/update-clase.dto';

@ApiTags('Clases')
@Controller('clases')
export class ClasesController {
  constructor(private readonly clasesService: ClasesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva clase (Solo ADMIN)' })
  @ApiResponse({ status: 201, description: 'Clase creada exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos o rango horario inválido.' })
  @ApiResponse({ status: 404, description: 'Entrenador no encontrado.' })
  @ApiResponse({ status: 409, description: 'Cruce de horario del entrenador.' })
  create(@Body() createDto: CreateClaseDto) {
    return this.clasesService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar clases con filtros por tipo, entrenador y fechas' })
  @ApiQuery({ name: 'tipo', required: false, example: 'spinning' })
  @ApiQuery({ name: 'entrenadorId', required: false, example: 1 })
  @ApiQuery({ name: 'desde', required: false, example: '2026-12-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-12-31' })
  @ApiResponse({ status: 200, description: 'Listado de clases.' })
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
  @ApiOperation({ summary: 'Consultar detalle de una clase por ID' })
  @ApiParam({ name: 'id', description: 'ID numérico de la clase' })
  @ApiResponse({ status: 200, description: 'Clase encontrada.' })
  @ApiResponse({ status: 404, description: 'Clase no encontrada.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clasesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar parcialmente una clase (Solo ADMIN)' })
  @ApiParam({ name: 'id', description: 'ID numérico de la clase' })
  @ApiResponse({ status: 200, description: 'Clase actualizada.' })
  @ApiResponse({ status: 404, description: 'Clase o entrenador no encontrado.' })
  @ApiResponse({ status: 409, description: 'Cruce de horario del entrenador.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateClaseDto,
  ) {
    return this.clasesService.update(id, updateDto);
  }
}