package com.fitzone.gateway.filter;

import com.fitzone.gateway.service.AuditoriaClient;
import com.fitzone.gateway.service.EventoAuditoria;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

@Component
public class AuditoriaFilter extends OncePerRequestFilter {

    private final AuditoriaClient auditoriaClient;

    public AuditoriaFilter(AuditoriaClient auditoriaClient) {
        this.auditoriaClient = auditoriaClient;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } finally {
            EventoAuditoria evento = new EventoAuditoria("gateway", null, null, request.getMethod(), request.getMethod(), request.getRequestURI(), request.getRemoteAddr(), response.getStatus(), Instant.now());
            auditoriaClient.enviar(evento);
        }
    }
}