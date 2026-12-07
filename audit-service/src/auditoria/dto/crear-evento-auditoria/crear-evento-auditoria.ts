import {
  IsString,
  IsInt,
  IsIP,
  IsDateString,
  IsOptional,
  IsNotEmpty,
  MaxLength,
  Min,
} from 'class-validator';

export class CrearEventoAuditoriaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  servicioOrigen: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  usuarioId: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  rol: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipoAccion: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  metodo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  ruta: string;

  @IsIP()
  ip: string;

  @IsInt()
  @Min(100)
  codigoRespuesta: number;

  @IsDateString()
  fecha: string;
}
