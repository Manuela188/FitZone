import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClasesModule } from '/clases/clases.module';
import { EntrenadoresModule } from './entrenadores/entrenadores.module';
import { MembresiasModule } from './membresias/membresias.module';
import { PlanesModule } from './planes/planes.module';
import { ReportesModule } from './reportes/reportes.module';
import { SociosModule } from './socios/socios.module';
import { ReservasModule } from './reservas/reservas.module';
import { AsistenciaModule } from './asistencia/asistencia.module';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
        extra: { allowPublicKeyRetrieval: true },
      }),
    }),
    AuditModule,
    AuthModule,
    ClasesModule,
    EntrenadoresModule,
    SociosModule,
    PlanesModule,
    MembresiasModule,
    ReservasModule,
    AsistenciaModule,
    ReportesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}