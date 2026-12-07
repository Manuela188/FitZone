
import { ApiBearerAuth } from '@nestjs/swagger';
import {
  Body,
  Controller,
  Post,
  Get,
  UseGuards,
  Req,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { RegistroDto } from './dto/registro.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { Rol } from '../roles/rol.enum.js';
import { CambiarRolDto } from '../usuarios/dto/cambiar-rol.dto.js';
import { CambiarEstadoDto } from '../usuarios/dto/cambiar-estado.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('registro')
  registrar(@Body() datos: RegistroDto) {
    return this.authService.registrar(datos);
  }

  @Post('login')
  login(@Body() datos: LoginDto) {
    return this.authService.login(datos.email, datos.password);
  }

  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  obtenerPerfil(@Req() request: any) {
    return request.user;
  }

  @Get('prueba-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  pruebaAdmin() {
    return {
      mensaje: 'Acceso permitido. El usuario tiene rol ADMIN.',
    };
  }

  // LISTAR USUARIOS (SOLO ADMIN)
  @ApiBearerAuth('bearer')
  @Get('usuarios')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  listarUsuarios() {
    return this.authService.listarUsuarios();
  }

  // CAMBIAR ROL DE UN USUARIO (SOLO ADMIN)
  @ApiBearerAuth('bearer')
  @Patch('usuarios/:id/rol')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  cambiarRol(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CambiarRolDto,
  ) {
    return this.authService.cambiarRolUsuario(id, datos.rol);
  }

  // ACTIVAR O DESACTIVAR USUARIO (SOLO ADMIN)
  @ApiBearerAuth('bearer')
  @Patch('usuarios/:id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CambiarEstadoDto,
  ) {
    return this.authService.cambiarEstadoUsuario(id, datos.activo);
  }
}