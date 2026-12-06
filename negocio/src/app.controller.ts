import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * Controlador principal del microservicio Negocio.
 */
@Controller()
export class AppController {
  /**
   * Inyecta el servicio principal de la aplicación.
   *
   * @param appService Servicio con la lógica base del microservicio.
   */
  constructor(private readonly appService: AppService) {}

  /**
   * Verifica que el microservicio esté activo y respondiendo.
   *
   * @returns Mensaje inicial de estado del servicio.
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}