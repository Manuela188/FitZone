import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class CreateReservaDto {
  @ApiProperty({
    example: 1,
    description: 'ID del socio que realiza la reserva',
  })
  @IsInt({ message: 'El campo socioId debe ser un número entero.' })
  @Min(1, { message: 'El campo socioId debe ser mayor a 0.' })
  socioId: number;

  @ApiProperty({
    example: 1,
    description: 'ID de la clase a reservar',
  })
  @IsInt({ message: 'El campo claseId debe ser un número entero.' })
  @Min(1, { message: 'El campo claseId debe ser mayor a 0.' })
  claseId: number;
}