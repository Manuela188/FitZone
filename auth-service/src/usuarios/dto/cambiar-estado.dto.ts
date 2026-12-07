import { IsBoolean } from 'class-validator';

export class CambiarEstadoDto {
  @IsBoolean({
    message: 'El estado debe ser true o false',
  })
  activo: boolean;
}
