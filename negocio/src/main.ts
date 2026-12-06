// Función que crea la aplicación NestJS
import { NestFactory } from '@nestjs/core';
// Módulo raíz que agrupa todo el microservicio
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// PENDIENTE (escríbelo tú): import de DocumentBuilder y SwaggerModule desde '@nestjs/swagger'

async function bootstrap() {
  // Crea la aplicación a partir del módulo raíz
  const app = await NestFactory.create(AppModule);

  // 1. Configura la información general de la API para Swagger
  const configuracion = new DocumentBuilder()
    .setTitle('FitZone - Negocio Central')
    .setDescription('API del microservicio de negocio de FitZone: socios, planes, membresías, entrenadores, clases, reservas y reportes')
    .setVersion('1.0')
    .build();
// 2. Construye el documento OpenAPI a partir de la app y la configuración
  const documento = SwaggerModule.createDocument(app, configuracion);
  
  // 3. Monta la interfaz interactiva de Swagger en la ruta /docs
  SwaggerModule.setup('docs', app, documento);

  // Pone la app a escuchar: usa el puerto de PORT en el .env, o 3000 si no existe
  await app.listen(process.env.PORT ?? 3000);
}
// Arranca la aplicación
bootstrap();