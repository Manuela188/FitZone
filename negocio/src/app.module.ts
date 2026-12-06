import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';    
import { EntrenadoresController } from './entrenadores/entrenadores.controller';
import { EntrenadoresService } from './entrenadores/entrenadores.service';
import { ClasesModule } from './clases/clases.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ClasesModule],
  controllers: [AppController, EntrenadoresController],
  providers: [AppService, EntrenadoresService],
})
export class AppModule {}
