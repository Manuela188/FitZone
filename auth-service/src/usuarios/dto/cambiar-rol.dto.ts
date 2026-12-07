import { IsEnum } from 'class-validator';
import { Rol } from '../../roles/rol.enum.js';

export class CambiarRolDto {
  @IsEnum(Rol, {
    message: 'El rol debe ser ADMIN, ENTRENADOR o SOCIO',
  })
  rol: Rol;
}
