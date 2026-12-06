import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClasesModule } from './clases/clases.module';
import { EntrenadoresModule } from './entrenadores/entrenadores.module';
import { MembresiasModule } from './membresias/membresias.module';
import { PlanesModule } from './planes/planes.module';
import { SociosModule } from './socios/socios.module';

/**
 * Módulo raíz de la aplicación: configura variables de entorno, conexión a MySQL
 * mediante TypeORM y registra los módulos de dominio del microservicio.
 */
@Module({
  imports: [
    // Carga las variables del archivo .env y las deja disponibles globalmente
    ConfigModule.forRoot({ isGlobal: true }),

    // Configura la conexión a la base de datos MySQL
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

    // Registra el módulo encargado de la gestión de clases
    ClasesModule,

    // Registra el módulo encargado de la gestión de entrenadores
    EntrenadoresModule,

    // Registra el módulo encargado de la gestión de socios
    SociosModule,

    // Registra el módulo encargado de la gestión de planes
    PlanesModule,

    // Registra el módulo encargado de la gestión de membresías
    MembresiasModule,
  ],

  // Controladores raíz de la aplicación
  controllers: [AppController],

  // Servicios raíz de la aplicación
  providers: [AppService],
})
export class AppModule {}