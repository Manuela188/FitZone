// Decoradores y clases base de NestJS para manejar excepciones HTTP y globales
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
// Tipos de petición y respuesta de Express usados en el contexto HTTP
import { Request, Response } from 'express';

// @Catch() sin argumentos captura cualquier excepción lanzada en la aplicación
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  // Método principal que intercepta la excepción y construye la respuesta JSON
  catch(exception: unknown, host: ArgumentsHost) {
    // Obtiene el contexto HTTP para acceder a la petición (request) y respuesta (response)
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Si es una HttpException usa su código HTTP; si no, responde 500 (error interno)
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Mensaje por defecto en español para errores no controlados
    let message: string | string[] = 'Error interno del servidor';

    // Extrae el mensaje detallado si la excepción es de tipo HttpException
    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();

      // Si la respuesta ya viene como texto plano
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        // Si viene como objeto (por ejemplo de ValidationPipe) y tiene propiedad message
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
      ) {
        const responseMessage = (exceptionResponse as { message?: unknown })
          .message;
        // Conserva el arreglo de errores de validación o el string si aplica
        if (Array.isArray(responseMessage) || typeof responseMessage === 'string') {
          message = responseMessage;
        } else {
          message = exception.message;
        }
      } else {
        message = exception.message;
      }
    }

    // Envía la respuesta estandarizada requerida por el proyecto
    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}