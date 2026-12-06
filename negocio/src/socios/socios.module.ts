import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Socio } from './entities/socio.entity';
import { SociosController } from './socios.controller';
import { SociosService } from './socios.service';

/**
 * Módulo de dominio que agrupa la entidad, controlador, servicio y repositorio de socios.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Socio])],
  controllers: [SociosController],
  providers: [SociosService],
  exports: [SociosService],
})
export class SociosModule {}