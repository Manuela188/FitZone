import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './guards/roles.guard';

/**
 * Módulo de autenticación y autorización (RBAC) para el microservicio negocio.
 * Valida tokens JWT emitidos por auth-service y expone los guards y decoradores
 * sin duplicar endpoints de login ni lógica de gestión de usuarios.
 */
@Module({
  imports: [
    // Configura Passport con estrategia JWT por defecto para validar tokens Bearer
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  providers: [
    // Estrategia que verifica la firma con JWT_SECRET y adjunta { id, email, rol } en req.user
    JwtStrategy,
    // Guard encargado de validar los roles definidos mediante el decorador @Roles
    RolesGuard,
  ],
  exports: [
    PassportModule,
    JwtStrategy,
    RolesGuard,
  ],
})
export class AuthModule {}