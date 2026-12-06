import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { Reserva } from './entities/reserva.entity';
import { Clase } from '../clases/entities/clase.entity';
import { Socio } from '../socios/entities/socio.entity';
import { Plan } from '../planes/entities/plan.entity';
import { Membresia } from '../membresias/entities/membresia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reserva, Clase, Socio, Plan, Membresia]),
  ],
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [ReservasService, TypeOrmModule],
})
export class ReservasModule {}