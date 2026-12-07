# FitZone - Sistema de gestión de gimnasio

Proyecto universitario (Grupo 2) de gestión de un gimnasio basado en **microservicios**: un API Gateway en Spring Boot que enruta hacia los servicios de autenticación, negocio y auditoría (NestJS), cada uno con su propia base de datos MySQL. Se despliega con **Docker Compose** y con **Kubernetes (minikube)**.

## Arquitectura

![Arquitectura](docs/arquitectura.png)

| Componente | Tecnología | Función |
|---|---|---|
| Gateway | Spring Boot 4 + Spring Cloud Gateway | Única entrada (puerto 8080). Enruta y envía eventos de auditoría |
| Auth | NestJS + TypeORM + MySQL | Registro, login y emisión de JWT |
| Negocio | NestJS + TypeORM + MySQL | Socios, planes, membresías, clases, reservas, asistencia y reportes |
| Auditoría | NestJS + TypeORM + MySQL | Guarda y lista los eventos que genera el Gateway |
| MySQL (x3) | MySQL 8.4 | Una base de datos por servicio: `auth_db`, `negocio_db`, `auditoria_db` |

Solo el Gateway se publica al exterior. Los servicios se comunican por la red interna y escuchan en el puerto 3000.

| Ruta en el Gateway | Destino | Ruta interna |
|---|---|---|
| `/api/auth/**` | Auth | `/auth/**` |
| `/api/fitzone/**` | Negocio | `/**` |
| `/api/audit/**` | Auditoría | `/audit/**` |

## Ejecutar con Docker Compose

Requisitos: Docker Desktop.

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

Deben aparecer 7 contenedores (Gateway, Auth, Negocio, Auditoría y 3 MySQL). El Gateway puede tardar 1 a 2 minutos en estar listo.

3. Prueba:

```
curl http://localhost:8080/api/fitzone/socios
curl http://localhost:8080/api/audit/eventos
curl http://localhost:8080/api/auth/perfil
```

El primero devuelve `[]`, el segundo lista los eventos auditados y el tercero responde 401 porque no lleva token.

4. Apagar: `docker compose down` (agrega `-v` para borrar también los datos).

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

Cuando todos estén en `Running`, abre un túnel al Ingress y prueba:

```
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8081:80
curl http://localhost:8081/api/fitzone/socios
```

Contenido de `k8s/`: un manifiesto por cada MySQL (PVC + Deployment + Service), uno por cada servicio (Deployment + Service) y `ingress.yaml`, que envía todo el tráfico al Gateway. Las imágenes son locales, por eso usan `imagePullPolicy: Never`.

## Autenticación y roles

- Auth emite un JWT firmado con `JWT_SECRET`. El payload incluye `sub`, `email` y `rol`.
- Roles: `ADMIN`, `ENTRENADOR` y `SOCIO`.
- El Gateway reenvía el encabezado `Authorization` sin modificarlo. Negocio valida el token con la misma clave (`JwtStrategy`).
- Respuestas: 401 si falta el token o es inválido, 403 si el rol no tiene permiso.

## Auditoría

El Gateway registra cada petición (servicio de origen, usuario, rol, método, ruta, IP, código de respuesta y fecha) y la envía de forma asíncrona a Auditoría (`POST /interno/eventos`, solo red interna). Se consultan con `GET /api/audit/eventos`, que devuelve los últimos 100 eventos.

## Flujo de trabajo en Git

Cada tarea se desarrolla en una rama `feature/...` o `fix/...` y se integra a `develop` mediante Pull Request con revisión de una compañera.

## Equipo

| Integrante | Responsabilidad |
|---|---|
| Manuela Perez Garcia | Gateway, Dockerfiles, Docker Compose, Kubernetes e Ingress, diagrama y README |
| Alejandra Ortega | Servicio de autenticación (registro, login y JWT con roles) |
| María Antonia Arroyave Gómez | Negocio: entrenadores, clases, reservas y asistencia |
| Salomé Toro | Negocio: socios, planes, membresías y reportes; guards de JWT y roles |