import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasModule } from './reservas/reservas.module';

@Module({
  imports: [
    // Carga el archivo .env y deja sus variables disponibles en toda la app
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a MySQL. Es "async" porque debe esperar a que ConfigModule
    // termine de leer el .env antes de usar sus valores
    TypeOrmModule.forRootAsync({
      // Le pide a Nest que entregue el ConfigService a la función de abajo
      inject: [ConfigService],
      // Función que devuelve la configuración de la conexión
      useFactory: (config: ConfigService) => ({
        // Tipo de base de datos
        type: 'mysql',
        // Dirección del servidor MySQL, leída de la variable DB_HOST del .env
        host: config.get('DB_HOST'),
        // Puerto de MySQL: el .env entrega texto, por eso se convierte a número con Number()
        port: Number(config.get('DB_PORT')),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true, //registra solo las entidades que se creen en los modulos 
        synchronize: true, //crea y ajusta las tablas automáticamente a partir de las entidades; solo para desarrollo, en producción se usan migraciones porque puede borrar o alterar datos
        extra: { allowPublicKeyRetrieval: true }, //permite que mysql2 pida la llave pública de MySQL 8.4 para autenticarse; solo para desarrollo local, en producción se usa SSL.
      }),
    }),

    ReservasModule,
  ],
  // Controladores que atienden las rutas HTTP de este módulo
  controllers: [AppController],
  // Servicios con la lógica que usan los controladores
  providers: [AppService],
})
export class AppModule {}