import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AsistenciaService } from './asistencia.service';
import { AsistenciaController } from './asistencia.controller';
import { Reserva } from '../reservas/entities/reserva.entity';
import { Clase } from '../clases/entities/clase.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Clase])],
  controllers: [AsistenciaController],
  providers: [AsistenciaService],
  exports: [AsistenciaService],
})
export class AsistenciaModule {}