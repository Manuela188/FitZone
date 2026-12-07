import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Valida automáticamente los datos que llegan a la API
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const configuracion = new DocumentBuilder()
    .setTitle('FitZone - Auditoría')
    .setDescription('Recibe y consulta los eventos de auditoría que envía el Gateway')
    .setVersion('1.0')
    .build();
  const documento = SwaggerModule.createDocument(app, configuracion);
  SwaggerModule.setup('docs', app, documento);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();