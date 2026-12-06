import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Membresia } from '../membresias/entities/membresia.entity';
import { Plan } from '../planes/entities/plan.entity';
import { Socio } from '../socios/entities/socio.entity';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

/**
 * Módulo de solo lectura para reportes de membresías (sin entidad propia).
 */
@Module({
  imports: [TypeOrmModule.forFeature([Membresia, Socio, Plan])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
