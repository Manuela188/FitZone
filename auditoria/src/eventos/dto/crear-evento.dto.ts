import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CrearEventoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  servicioOrigen: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  usuarioId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  rol?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  tipoAccion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  metodo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  ruta: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(45)
  ip: string;

  @IsInt()
  codigoRespuesta: number;

  @IsDateString()
  fecha: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  entidad?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  entidadId?: string | null;

  @IsOptional()
  @IsObject()
  estadoAnterior?: Record<string, any> | null;

  @IsOptional()
  @IsObject()
  estadoNuevo?: Record<string, any> | null;
}