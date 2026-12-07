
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
        'El correo electrÃ³nico ya estÃ¡ registrado',
      );
    }

    const passwordHash = await bcrypt.hash(datos.password, 10);

    const usuario = await this.usuariosService.crear({
      email: datos.email,
      nombreCompleto: datos.nombreCompleto,
      passwordHash,
      rol: Rol.SOCIO,
    });

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
    };
  }

  // INICIO DE SESIÃ“N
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
      accessToken,
    };
  }

  // Funciones administrativas de usuarios
  listarUsuarios() {
    return this.usuariosService.listarTodos();
  }

  cambiarRolUsuario(id: number, rol: Rol) {
    return this.usuariosService.cambiarRol(id, rol);
  }

  cambiarEstadoUsuario(id: number, activo: boolean) {
    return this.usuariosService.cambiarEstado(id, activo);
  }
}







