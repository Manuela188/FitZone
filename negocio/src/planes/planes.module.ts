import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { PlanesController } from './planes.controller';
import { PlanesService } from './planes.service';

/**
 * Módulo de Planes: registra el repositorio de `Plan` y exporta `PlanesService` para otros módulos (como Membresías).
 */
@Module({
  imports: [TypeOrmModule.forFeature([Plan])],
  controllers: [PlanesController],
  providers: [PlanesService],
  exports: [PlanesService],
})
export class PlanesModule {}