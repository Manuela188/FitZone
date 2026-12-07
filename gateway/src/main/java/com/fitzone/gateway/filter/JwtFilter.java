package com.fitzone.gateway.filter;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

@Component
@Order(2)
public class JwtFilter extends OncePerRequestFilter {

    @Value("${jwt.secret}")
    private String secret;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        if (esRutaPublica(request)) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            responderNoAutorizado(request, response, "Token requerido");
            return;
        }

        String token = header.substring(7);
        DecodedJWT jwt;
        try {
            jwt = JWT.require(Algorithm.HMAC256(secret)).build().verify(token);
        } catch (JWTVerificationException e) {
            responderNoAutorizado(request, response, "Token inválido o expirado");
            return;
        }

        request.setAttribute("usuarioId", jwt.getSubject());
        request.setAttribute("rol", jwt.getClaim("rol").asString());

        filterChain.doFilter(request, response);
    }

    private boolean esRutaPublica(HttpServletRequest request) {
        String ruta = request.getRequestURI();
        return "POST".equals(request.getMethod())
                && ("/api/auth/login".equals(ruta) || "/api/auth/registro".equals(ruta));
    }

    private void responderNoAutorizado(HttpServletRequest request,
                                       HttpServletResponse response,
                                       String mensaje) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        String path = request.getRequestURI().replace("\\", "\\\\").replace("\"", "\\\"");
        String json = String.format(
                "{\"statusCode\":401,\"message\":\"%s\",\"timestamp\":\"%s\",\"path\":\"%s\"}",
                mensaje, Instant.now(), path);
        response.getWriter().write(json);
    }
}