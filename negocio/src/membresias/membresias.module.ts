import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlanesModule } from '../planes/planes.module';
import { SociosModule } from '../socios/socios.module';
import { Membresia } from './entities/membresia.entity';
import { MembresiasController } from './membresias.controller';
import { MembresiasService } from './membresias.service';

/**
 * Módulo de Membresías: importa SociosModule y PlanesModule para validar reglas de negocio
 * y exporta MembresiasService para consumo externo (por ejemplo, en reservas y reportes).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Membresia]),
    SociosModule,
    PlanesModule,
  ],
  controllers: [MembresiasController],
  providers: [MembresiasService],
  exports: [MembresiasService],
})
export class MembresiasModule {}
