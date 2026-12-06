import { PartialType } from '@nestjs/swagger';
import { CreatePlanDto } from './create-plan.dto';

/**
 * DTO para actualización parcial (PATCH): hereda todas las propiedades de CreatePlanDto como opcionales.
 */
export class UpdatePlanDto extends PartialType(CreatePlanDto) {}