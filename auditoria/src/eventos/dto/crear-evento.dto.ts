import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CrearEventoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  servicioOrigen: string;

  // Pueden venir nulos: el Gateway todavÃ­a no valida el JWT
  @IsOptional()
  @IsString()
  @MaxLength(50)
  usuarioId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  rol?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  entidad?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  entidadId?: string | null;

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
}
