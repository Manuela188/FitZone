import { PartialType } from '@nestjs/swagger';
import { CreateMembresiaDto } from './create-membresia.dto';

/**
 * DTO para actualización parcial de una membresía.
 */
export class UpdateMembresiaDto extends PartialType(CreateMembresiaDto) {}
