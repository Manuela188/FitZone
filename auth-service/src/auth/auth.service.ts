
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { RegistroDto } from './dto/registro.dto.js';
import { Rol } from '../roles/rol.enum.js';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  // REGISTRO DE USUARIOS
  async registrar(datos: RegistroDto) {
    const usuarioExistente =
      await this.usuariosService.buscarPorEmail(datos.email);

    if (usuarioExistente) {
      throw new ConflictException(
        'El correo electrónico ya está registrado',
      );
    }

    const passwordHash = await bcrypt.hash(datos.password, 10);

    const usuario = await this.usuariosService.crear({
      email: datos.email,
      nombreCompleto: datos.nombreCompleto,
      passwordHash,
      rol: Rol.SOCIO,
    });

    return {
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombreCompleto: usuario.nombreCompleto,
        rol: usuario.rol,
      },
    };
  }

  // INICIO DE SESIÓN
  async login(email: string, password: string) {
    const usuario =
      await this.usuariosService.buscarPorEmailConPassword(email);

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const passwordValida = await bcrypt.compare(
      password,
      usuario.passwordHash,
    );

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      mensaje: 'Inicio de sesión exitoso',
      access_token: accessToken,
      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombreCompleto: usuario.nombreCompleto,
        rol: usuario.rol,
      },
    };
  }
}

