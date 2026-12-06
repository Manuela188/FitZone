import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntrenadoresController } from './entrenadores/entrenadores.controller';
import { EntrenadoresService } from './entrenadores/entrenadores.service';
import { ClasesModule } from './clases/clases.module';
import { SociosModule } from './socios/socios.module';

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

    // Registra el módulo encargado de la gestión de socios
    SociosModule,
  ],

  // Controladores que atienden las solicitudes HTTP
  controllers: [AppController, EntrenadoresController],

  // Servicios que contienen la lógica de negocio
  providers: [AppService, EntrenadoresService],
})
export class AppModule {}