# FITZONE
## MATRIZ DE PERMISOS

### 1. ROLES DEL SISTEMA

| ROL | DESCRIPCION |
|---|---|
| ADMIN | Administrador del sistema. Gestiona las operaciones administrativas. |
| ENTRENADOR | Encargado de las clases y el registro de asistencia. |
| SOCIO | Usuario que utiliza los servicios del gimnasio y gestiona sus reservas. |

### 2. MATRIZ DE PERMISOS

**Convenciones:**
- SI: Tiene permiso.
- NO: No tiene permiso.
- PENDIENTE: Requiere implementacion o verificacion.

| MODULO | FUNCIONALIDAD | ADMIN | ENTRENADOR | SOCIO |
|---|---|---|---|---|
| AUTENTICACION | Registro de usuario | Publico | Publico | Publico |
| AUTENTICACION | Inicio de sesion | Publico | Publico | Publico |
| AUTENTICACION | Consultar perfil | SI | SI | SI |
| AUTENTICACION | Consultar prueba de administrador | SI | NO | NO |
| CLASES | Crear clases | SI | NO | NO |
| CLASES | Consultar clases | SI | SI | SI |
| CLASES | Actualizar clases | SI | NO | NO |
| ENTRENADORES | Crear entrenadores | SI | NO | NO |
| ENTRENADORES | Consultar entrenadores | SI | SI | SI |
| ENTRENADORES | Actualizar entrenadores | SI | NO | NO |
| ENTRENADORES | Desactivar entrenadores | SI | NO | NO |
| RESERVAS | Crear reservas | SI | NO | SI |
| RESERVAS | Consultar reservas | SI | SI | SI |
| RESERVAS | Cancelar reservas | SI | NO | SI |
| ASISTENCIA | Registrar asistencia | SI | SI | NO |
| ASISTENCIA | Consultar asistencia por clase | SI | SI | NO |
| ASISTENCIA | Consultar reporte de ocupacion | SI | NO | NO |
| SOCIOS | Consultar y gestionar socios | PENDIENTE | PENDIENTE | PENDIENTE |
| PLANES | Gestionar planes | PENDIENTE | PENDIENTE | PENDIENTE |
| MEMBRESIAS | Gestionar membresias | PENDIENTE | PENDIENTE | PENDIENTE |
| REPORTES | Consultar reportes de membresias e ingresos | PENDIENTE | PENDIENTE | PENDIENTE |
| AUDITORIA | Consultar eventos de auditoria | SI | NO | NO |
| USUARIOS | Listar usuarios | PENDIENTE | NO DISPONIBLE | NO DISPONIBLE |
| USUARIOS | Cambiar roles | PENDIENTE | NO DISPONIBLE | NO DISPONIBLE |
| USUARIOS | Activar y desactivar usuarios | PENDIENTE | NO DISPONIBLE | NO DISPONIBLE |

### 3. OBSERVACIONES DE SEGURIDAD

1. El Gateway permite publicamente unicamente el registro y el inicio de sesion.
2. Las demas rutas requieren un token JWT valido al ingresar por el Gateway.
3. La consulta de auditoria esta restringida al rol ADMIN desde el Gateway.
4. Los modulos de clases, entrenadores, reservas y asistencia utilizan JwtAuthGuard y RolesGuard.
5. Los modulos de socios, planes, membresias y reportes requieren implementar restricciones por rol en sus controladores.
6. Se debe verificar que los socios solamente puedan consultar y gestionar sus propios registros y reservas.
7. Los endpoints internos de auditoria deben protegerse para evitar accesos externos no autorizados.

### 4. FUNCIONALIDADES PENDIENTES

- Implementar la administracion de usuarios y roles.
- Aplicar controles de acceso por rol en los modulos pendientes.
- Verificar las restricciones de acceso a los registros de cada socio.
- Revisar la proteccion de los endpoints internos de auditoria.

### 5. CONSIDERACIONES

Esta matriz representa el estado del codigo revisado en la rama develop. Las funcionalidades marcadas como pendientes no deben considerarse implementadas hasta que se desarrollen y se prueben las restricciones correspondientes.
