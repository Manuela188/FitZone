package com.fitzone.gateway.service;

import java.time.Instant;

public record EventoAuditoria(
        String servicioOrigen,
        String usuarioId,
        String rol,
        String tipoAccion,
        String metodo,
        String ruta,
        String ip,
        int  codigoRespuesta,
        Instant fecha
) {
}