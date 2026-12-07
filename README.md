# FitZone - Sistema de gestión de gimnasio

Proyecto universitario (Grupo 2) de gestión de un gimnasio basado en **microservicios**: un API Gateway en Spring Boot que enruta hacia los servicios de autenticación, negocio y auditoría (NestJS), cada uno con su propia base de datos MySQL. Se despliega con **Docker Compose** y con **Kubernetes (minikube)**.

## Arquitectura

![Arquitectura](docs/arquitectura.png)

| Componente | Tecnología | Función |
|---|---|---|
| Gateway | Spring Boot 4 + Spring Cloud Gateway | Única entrada (puerto 8080). Valida el JWT, enruta y envía eventos de auditoría |
| Auth | NestJS + TypeORM + MySQL | Registro, login y emisión de JWT |
| Negocio | NestJS + TypeORM + MySQL | Socios, planes, membresías, clases, reservas, asistencia y reportes |
| Auditoría | NestJS + TypeORM + MySQL | Guarda y lista los eventos que genera el Gateway |
| MySQL (x3) | MySQL 8.4 | Una base de datos por servicio: `auth_db`, `negocio_db`, `auditoria_db` |

Solo el Gateway se publica al exterior. Los servicios se comunican por la red interna y escuchan en el puerto 3000. Cada servicio crea sus tablas al arrancar (TypeORM con `synchronize`), por lo que las bases no necesitan scripts de creación.

| Ruta en el Gateway | Destino | Ruta interna |
|---|---|---|
| `/api/auth/**` | Auth | `/auth/**` |
| `/api/fitzone/**` | Negocio | `/**` |
| `/api/audit/**` | Auditoría | `/audit/**` |

## Ejecutar con Docker Compose

Requisitos: Docker Desktop. Los comandos de este README son para PowerShell en Windows.

1. Crea un archivo `.env` en la raíz del proyecto (no se sube a Git):

```
AUTH_DB_ROOT_PASSWORD=<contraseña>
NEGOCIO_DB_ROOT_PASSWORD=<contraseña>
AUDITORIA_DB_ROOT_PASSWORD=<contraseña>
JWT_SECRET=<secreto>
```

2. Levanta todo:

```
docker compose up -d --build
docker compose ps
```

Deben aparecer 7 contenedores (Gateway, Auth, Negocio, Auditoría y 3 MySQL). El Gateway puede tardar 2 minutos en estar listo.

3. Prueba sin token. Debe responder 401:

```
curl.exe -i http://localhost:8080/api/fitzone/socios
```

4. Registra un usuario, inicia sesión y consulta con el token:

```
Set-Content -Path registro.json -Value '{"email":"usuario@fitzone.com","nombreCompleto":"Usuario Prueba","password":"Prueba1234"}' -Encoding ascii
Set-Content -Path login.json -Value '{"email":"usuario@fitzone.com","password":"Prueba1234"}' -Encoding ascii
curl.exe -s -X POST http://localhost:8080/api/auth/registro -H "Content-Type: application/json" -d "@registro.json"
$token = (curl.exe -s -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "@login.json" | ConvertFrom-Json).access_token
curl.exe -i http://localhost:8080/api/fitzone/socios -H "Authorization: Bearer $token"
curl.exe -s http://localhost:8080/api/audit/eventos -H "Authorization: Bearer $token"
Remove-Item registro.json, login.json
```

Con token, `socios` responde 200 y los eventos de auditoría incluyen el `usuarioId` y el `rol` del usuario.

5. Apagar: `docker compose down` (agrega `-v` para borrar también los datos).

## Datos de prueba

La carpeta `datos-prueba/` tiene los scripts SQL con información de ejemplo. Se cargan sobre bases limpias y en este orden, porque los ids de usuario deben quedar del 1 al 6:

1. Base limpia: `docker compose down -v` y luego `docker compose up -d --build` (espera 2 minutos).
2. Registrar los 6 usuarios por la API (clave `Prueba1234`):

```
$usuarios = @(
  @{e="admin@fitzone.com";       n="Administrador FitZone"},
  @{e="entrenador1@fitzone.com"; n="Carlos Ramirez"},
  @{e="entrenador2@fitzone.com"; n="Laura Gomez"},
  @{e="socio1@fitzone.com";      n="Ana Torres"},
  @{e="socio2@fitzone.com";      n="Pedro Martinez"},
  @{e="socio3@fitzone.com";      n="Sofia Herrera"}
)
foreach ($u in $usuarios) {
  $body = @{email=$u.e; nombreCompleto=$u.n; password="Prueba1234"} | ConvertTo-Json -Compress
  [System.IO.File]::WriteAllText("$PWD\tmp.json", $body, (New-Object System.Text.UTF8Encoding($false)))
  curl.exe -s -X POST http://localhost:8080/api/auth/registro -H "Content-Type: application/json" -d "@tmp.json"
}
Remove-Item tmp.json
```

3. Asignar roles y cargar los datos de Negocio:

```
Get-Content datos-prueba\seed-auth.sql -Raw | docker compose exec -T mysql-auth sh -c 'mysql -uroot -p$MYSQL_ROOT_PASSWORD auth_db'
Get-Content datos-prueba\seed-negocio.sql -Raw | docker compose exec -T mysql-negocio sh -c 'mysql -uroot -p$MYSQL_ROOT_PASSWORD negocio_db'
```

| Usuario | Rol |
|---|---|
| `admin@fitzone.com` | ADMIN |
| `entrenador1@fitzone.com`, `entrenador2@fitzone.com` | ENTRENADOR |
| `socio1@fitzone.com`, `socio2@fitzone.com`, `socio3@fitzone.com` | SOCIO |

Los datos de Negocio son 3 planes, 2 entrenadores, 3 socios, 3 clases, 3 membresías y 3 reservas.

## Ejecutar con Kubernetes (minikube)

Requisitos: minikube y kubectl. En equipos con poca memoria no ejecutes Compose y Kubernetes a la vez.

```
minikube start --driver=docker --cpus=2 --memory=3072
docker compose build
minikube image load fitzone-gateway:latest
minikube image load fitzone-auth:latest
minikube image load fitzone-negocio:latest
minikube image load fitzone-auditoria:latest
minikube image load mysql:8.4
```

Las contraseñas no están en el repositorio. Crea el Secret con los mismos valores del `.env`:

```
kubectl create secret generic fitzone-secrets --from-literal=AUTH_DB_ROOT_PASSWORD=<contraseña> --from-literal=NEGOCIO_DB_ROOT_PASSWORD=<contraseña> --from-literal=AUDITORIA_DB_ROOT_PASSWORD=<contraseña> --from-literal=JWT_SECRET=<secreto>
```

Activa el Ingress, aplica los manifiestos de `k8s/` y revisa los pods:

```
minikube addons enable ingress
kubectl apply -f k8s
kubectl get pods
```

Cuando todos estén en `Running` (el Gateway puede tardar 2 a 3 minutos), abre un túnel al Ingress en otra ventana y déjalo abierto:

```
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8081:80
```

Prueba (mismo flujo que en Compose, con el puerto 8081):

```
curl.exe -i http://localhost:8081/api/fitzone/socios
Set-Content -Path registro.json -Value '{"email":"usuario@fitzone.com","nombreCompleto":"Usuario Prueba","password":"Prueba1234"}' -Encoding ascii
Set-Content -Path login.json -Value '{"email":"usuario@fitzone.com","password":"Prueba1234"}' -Encoding ascii
curl.exe -s -X POST http://localhost:8081/api/auth/registro -H "Content-Type: application/json" -d "@registro.json"
$token = (curl.exe -s -X POST http://localhost:8081/api/auth/login -H "Content-Type: application/json" -d "@login.json" | ConvertFrom-Json).access_token
curl.exe -i http://localhost:8081/api/fitzone/socios -H "Authorization: Bearer $token"
Remove-Item registro.json, login.json
```

El primer `curl` responde 401 y el último, 200.

Contenido de `k8s/`:

- `configmap.yaml`: ConfigMap `fitzone-config` con la configuración que no es secreta (hosts, puertos, usuario y nombres de base de datos, URLs internas de los servicios). Los Deployments y las bases MySQL la leen con `configMapKeyRef`.
- Secret `fitzone-secrets`: contraseñas de las bases y `JWT_SECRET`. Se crea por comando y no está en el repositorio.
- Un manifiesto por cada MySQL (PVC + Deployment + Service) y uno por cada servicio (Deployment + Service).
- `ingress.yaml`: envía todo el tráfico al Gateway, que es la única entrada.

Las imágenes son locales, por eso usan `imagePullPolicy: Never`.

## Autenticación y roles

- Auth emite un JWT (HS256) firmado con `JWT_SECRET`. El payload incluye `sub`, `email` y `rol`.
- Roles: `ADMIN`, `ENTRENADOR` y `SOCIO`.
- El Gateway valida el JWT en todas las rutas, excepto `POST /api/auth/registro` y `POST /api/auth/login`, que son públicas. Si falta el token o es inválido o expiró, responde 401 con un JSON (`statusCode`, `message`, `timestamp`, `path`).
- Con el token válido, el Gateway reenvía el encabezado `Authorization` y registra en la auditoría el usuario y el rol.
- Negocio vuelve a validar el token con la misma clave (`JwtStrategy`) y aplica los permisos por rol con `JwtAuthGuard` y `RolesGuard`. Si el rol no tiene permiso, responde 403.

## Auditoría

El Gateway registra cada petición (servicio de origen, usuario, rol, método, ruta, IP, código de respuesta y fecha) y la envía de forma asíncrona a Auditoría (`POST /interno/eventos`, solo red interna). Se consultan con `GET /api/audit/eventos` (requiere token), que devuelve los últimos 100 eventos.

## Flujo de trabajo en Git

Cada tarea se desarrolla en una rama `feature/...` o `fix/...` y se integra a `develop` mediante Pull Request con revisión de una compañera.

## Equipo

| Integrante | Responsabilidad |
|---|---|
| Manuela Perez Garcia | Gateway (incluida la validación de JWT), Dockerfiles, Docker Compose, Kubernetes e Ingress, diagrama y README |
| Alejandra Ortega | Servicio de autenticación (registro, login y JWT con roles) |
| María Antonia Arroyave Gómez | Negocio: entrenadores, clases, reservas y asistencia |
| Salomé Toro | Negocio: socios, planes, membresías y reportes; guards de JWT y roles |
