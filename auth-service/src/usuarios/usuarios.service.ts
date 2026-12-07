

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity.js';
import { Rol } from '../roles/rol.enum.js';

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

  // Listar usuarios sin exponer sus contraseñas
  async listarTodos(): Promise<Usuario[]> {
    return this.usuarioRepository.find({
      select: {
        id: true,
        email: true,
        nombreCompleto: true,
        rol: true,
        activo: true,
        fechaCreacion: true,
        fechaActualizacion: true,
      },
    });
  }

  // Buscar usuario por ID
  async buscarPorId(id: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  // Cambiar rol de un usuario
  async cambiarRol(id: number, rol: Rol): Promise<Usuario> {
    const usuario = await this.buscarPorId(id);

    usuario.rol = rol;

    return this.usuarioRepository.save(usuario);
  }

  // Activar o desactivar un usuario
  async cambiarEstado(id: number, activo: boolean): Promise<Usuario> {
    const usuario = await this.buscarPorId(id);

    usuario.activo = activo;

    return this.usuarioRepository.save(usuario);
  }}

