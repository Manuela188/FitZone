import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntrenadoresService } from './entrenadores.service';
import { EntrenadoresController } from './entrenadores.controller';
import { Entrenador } from './entities/entrenador.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Entrenador])],
  controllers: [EntrenadoresController],
  providers: [EntrenadoresService],
  exports: [EntrenadoresService, TypeOrmModule],
})
export class EntrenadoresModule {}