import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clase } from './entities/clase.entity';
import { Entrenador } from '../entrenadores/entities/entrenador.entity';
import { ClasesController } from './clases.controller';
import { ClasesService } from './clases.service';

@Module({
  imports: [TypeOrmModule.forFeature([Clase, Entrenador])],
  controllers: [ClasesController],
  providers: [ClasesService],
})
export class ClasesModule {}