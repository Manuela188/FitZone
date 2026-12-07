import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface RegistrarEventoAuditoriaParams {
  usuarioId?: string | number | null;
  rol?: string | null;
  tipoAccion: string;
  metodo: string;
  ruta: string;
  codigoRespuesta?: number;
  entidad: string;
  entidadId?: string | number | null;
  estadoAnterior: Record<string, any> | null;
  estadoNuevo: Record<string, any> | null;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  private readonly auditoriaUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.auditoriaUrl =
      this.configService.get<string>('AUDITORIA_URL') || 'http://auditoria:3000';
  }

  async registrarEvento(params: RegistrarEventoAuditoriaParams): Promise<void> {
    const payload = {
      servicioOrigen: 'negocio',
      usuarioId: params.usuarioId != null ? String(params.usuarioId) : null,
      rol: params.rol ?? null,
      tipoAccion: params.tipoAccion,
      metodo: params.metodo,
      ruta: params.ruta,
      ip: 'interno-negocio',
      codigoRespuesta: params.codigoRespuesta ?? 200,
      fecha: new Date().toISOString(),
      entidad: params.entidad,
      entidadId: params.entidadId != null ? String(params.entidadId) : null,
      estadoAnterior: params.estadoAnterior,
      estadoNuevo: params.estadoNuevo,
    };

    try {
      const response = await fetch(`${this.auditoriaUrl}/interno/eventos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        this.logger.warn(
          `Auditoría respondió ${response.status}: ${text}`,
        );
      }
    } catch (error) {
      this.logger.warn(
        `No se pudo enviar evento de auditoría: ${(error as Error).message}`,
      );
    }
  }
}