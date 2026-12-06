package com.fitzone.gateway.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AuditoriaClient {

    private static final Logger log = LoggerFactory.getLogger(AuditoriaClient.class);

    private final RestClient restClient;

    public AuditoriaClient(@Value("${AUDITORIA_URL:http://localhost:3003}") String urlAuditoria) {
        this.restClient = RestClient.create(urlAuditoria);
    }
 @Async
    public void enviar(EventoAuditoria evento) {
        try {
            restClient.post().uri("/interno/eventos").body(evento).retrieve().toBodilessEntity();
        } catch (Exception e) {
            log.warn("No se pudo enviar el evento a Auditoria: {}", e.getMessage());
        }
    }

}
