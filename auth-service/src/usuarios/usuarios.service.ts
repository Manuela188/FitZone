

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  // Buscar usuario por correo
  async buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({
      where: { email },
    });
  }

  // Buscar usuario por correo incluyendo el hash
  async buscarPorEmailConPassword(
    email: string,
  ): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        nombreCompleto: true,
        passwordHash: true,
        rol: true,
        activo: true,
      },
    });
  }

  // Crear usuario
  async crear(datos: Partial<Usuario>): Promise<Usuario> {
    const usuario = this.usuarioRepository.create(datos);
    return this.usuarioRepository.save(usuario);
  }
}
