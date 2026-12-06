import { PartialType } from '@nestjs/swagger';
import { CreateSocioDto } from './create-socio.dto';

// Todos los campos son opcionales porque el PATCH modifica solo lo que se envía.
export class UpdateSocioDto extends PartialType(CreateSocioDto) {}