# Murmuri

![Vista de inicio de Murmuri](docs/cover.gif)

![Vue 3](https://img.shields.io/badge/Vue_3-35495E?style=for-the-badge&logo=vuedotjs&logoColor=4FC08D)
![NestJS](https://img.shields.io/badge/NestJS-114047?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![CI](https://github.com/ptorresrenau/murmuriWebApp/actions/workflows/ci.yml/badge.svg?style=for-the-badge)

> Un pequeño rincón para compartir ideas, historias y murmullos.

## ¿Qué es Murmuri?

Murmuri es una aplicación de mensajería con una regla sencilla: **no hay conversación sin dos solicitudes cruzadas**. Una persona envía una solicitud con un mensaje; solo cuando la otra persona responde con otra solicitud se abre un chat, y ambos mensajes iniciales quedan ya dentro de él. Las solicitudes y las conversaciones caducan a los 3 días, y los mensajes se entregan en tiempo real por WebSockets.

El proyecto está organizado como un monorepo que separa la SPA, la API y los contratos de tipos compartidos entre ambas.

## Stack y decisiones técnicas

| Capa               | Tecnología                                            | Decisión                                                                                                                                                    |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cliente            | Vue 3 (Composition API) + Vite + TypeScript           | Componentes de un solo archivo con tipado estricto y un arranque de desarrollo rápido.                                                                      |
| Estado del cliente | Pinia + TanStack Vue Query                            | Pinia guarda la sesión y el estado de la UI; Vue Query gestiona la caché de datos del servidor, la invalidación y los estados de carga.                     |
| Interfaz           | Tailwind CSS 4 + DaisyUI (tema `y2k`)                 | Tema propio y componentes base reutilizables (modales, botones, búsqueda) en `modules/common`.                                                              |
| Tiempo real        | Socket.IO (`socket.io-client` / `@nestjs/websockets`) | El cliente se conecta con el JWT en el handshake y escucha los eventos del servidor.                                                                        |
| API                | NestJS 12 sobre Express                               | Arquitectura por módulos, inyección de dependencias, `ValidationPipe` global y guardas reutilizables.                                                       |
| Persistencia       | TypeORM + PostgreSQL                                  | Entidades por dominio, carga automática de entidades y consultas tipadas desde los servicios.                                                               |
| Autenticación      | Passport + JWT + bcrypt                               | Decorador `@Auth()` compuesto, guard de roles y decorador `@GetUser()` para acceder al usuario autenticado.                                                 |
| Eventos internos   | `@nestjs/event-emitter` + `@nestjs/schedule`          | El match se publica como evento y otra clase crea la conversación; un cron marca las solicitudes caducadas.                                                 |
| Fotos              | Cloudinary                                            | Las imágenes se suben al proveedor y en la base de datos solo se guarda la URL.                                                                             |
| Contratos          | `packages/shared`                                     | Interfaces TypeScript (`AuthResponse`, `PublicProfile`, `ConversationMessage`, ...) importadas por backend y frontend: un único contrato para cada payload. |
| Infraestructura    | npm workspaces, Docker Compose y GitHub Actions       | Un solo `npm install` para todo el monorepo, PostgreSQL aislado en local y CI que verifica lint y build.                                                    |

## Funcionalidades

- **Cuentas**: registro, inicio de sesión, verificación de sesión, JWT persistido en `localStorage`, guard de rutas protegidas y cierre de sesión que limpia la caché.
- **Perfiles**: búsqueda de usuarios por ID, perfil público, edición del nombre, hasta 5 intereses y 4 fotos.
- **Solicitudes**: envío con mensaje, lista de solicitudes pendientes, expiración automática a los 3 días y detección de solicitudes recíprocas (match).
- **Conversaciones**: se crean al producirse un match con los dos mensajes de las solicitudes, se reutilizan si vuelve a haber match tras caducar, y muestran mensajes, contador de no leídos y marcar como leído.
- **Tiempo real**: los mensajes llegan al destinatario conectado sin recargar y el servidor informa de los clientes conectados.

## Estructura del monorepo

```text
.
├── apps/
│   ├── api-server/                 # API REST + WebSockets (NestJS)
│   │   └── src/
│   │       ├── auth/               # Registro, login, JWT, guardas y decoradores
│   │       ├── conversation-requests/ # Solicitudes, match y expiración (cron)
│   │       ├── conversations/      # Conversaciones creadas a partir de un match
│   │       ├── messages/           # Mensajería REST y contador de no leídos
│   │       ├── messages-ws/        # Gateway de Socket.IO
│   │       ├── photos/ interests/ files/ # Perfil, intereses y Cloudinary
│   │       └── seed/               # Datos de ejemplo
│   └── web-app/                    # SPA (Vue 3 + Vite)
│       └── src/
│           ├── modules/            # auth, landing, profile, requests, conversations, common
│           ├── api/                # Cliente Axios y configuración de Vue Query
│           └── router/             # Rutas y guard de autenticación
├── packages/shared/                # Interfaces compartidas por API y SPA
├── docker-compose.yaml             # PostgreSQL en local
├── .github/workflows/ci.yml        # Lint, tests (placeholder) y build
└── docs/cover.gif                  # Captura animada de portada
```

## Puesta en marcha

### Requisitos

- Node.js 22 LTS o superior (la SPA declara compatibilidad con `^22.18.0 || >=24.12.0`)
- npm
- Docker para levantar PostgreSQL

### 1. Instalar dependencias

Desde la raíz del repositorio, se instalan los tres workspaces:

```bash
npm install
```

### 2. Configurar las variables de entorno

Hay tres archivos `.env`, cada uno gitignoreado y con una responsabilidad distinta. La plantilla `.env.template` de la raíz conserva valores de la base del proyecto inicial (`TesloDB`, puerto `5432`); usa estos valores, con tu propia contraseña, para que todo arranque:

**`.env` de la raíz** (lo lee Docker Compose):

```dotenv
DB_PASSWORD=tu_contraseña
DB_NAME=MurmuriDB
```

**`apps/api-server/.env`** (lo lee NestJS):

```dotenv
DB_HOST=localhost
DB_PORT=5433
DB_NAME=MurmuriDB
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
PORT=3000
HOST_API=http://localhost:3000/api
JWT_SECRET=cambia-este-secreto
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

> El puerto expuesto por Docker es el **5433**, no el 5432. Pon exactamente la misma contraseña en el `.env` de la raíz y en el de `apps/api-server`: la primera la usa Docker al crear el contenedor y la segunda la usa NestJS para conectarse. Si ya existe el volumen `postgres_data`, PostgreSQL conserva la contraseña con la que se creó: mantenla (la de `.env.template`) o elimina el volumen con `docker compose down -v` para empezar de cero. Las credenciales de Cloudinary solo son necesarias para subir fotos; sin ellas el resto de la aplicación funciona.

**`apps/web-app/.env`** (lo lee Vite):

```dotenv
VITE_MURMURI_API_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
```

### 3. Levantar la base de datos

```bash
docker compose up -d
```

PostgreSQL queda en `localhost:5433` y sus datos se guardan en el volumen con nombre `postgres_data`.

### 4. Cargar datos de ejemplo (opcional pero recomendable)

Con la API en marcha:

```bash
npm run seed --workspace=api-server
```

Equivale a `GET http://localhost:3000/api/seed`. **Borra los usuarios, fotos e intereses actuales** antes de insertar cinco usuarios de prueba. Todos usan la contraseña `Test1234` (por ejemplo, `ana@test.com`, `maria@test.com`, `carlos@test.com`). Busca a un usuario por su ID desde la portada, envíale una solicitud y repite el proceso con el otro usuario para ver el match y el chat.

### 5. Arrancar las dos aplicaciones

En dos terminales independientes:

```bash
npm run start:dev --workspace=api-server
npm run dev --workspace=web-app
```

- SPA: <http://localhost:5173>
- API: <http://localhost:3000/api>
- WebSocket: <http://localhost:3000>

### Build

```bash
npm run build --workspace=api-server
npm run build --workspace=web-app
```

El resultado son dos procesos independientes: la API sirve bajo `/api` y los WebSockets en `/socket.io`, mientras que la SPA es un frontend estático.

## API y eventos

Todas las rutas llevan el prefijo `/api`. Las protegidas esperan `Authorization: Bearer <JWT>`.

| Método                              | Ruta                                           | Descripción                                             |
| ----------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| `POST`                              | `/auth/register` · `/auth/login`               | Crear cuenta e iniciar sesión.                          |
| `GET`                               | `/auth/check-status` · `/auth/public/:id_user` | Validar sesión y obtener un perfil público.             |
| `POST`                              | `/auth`                                        | Actualizar el nombre completo.                          |
| `POST` · `GET`                      | `/conversation-requests`                       | Enviar una solicitud y listar las propias.              |
| `GET`                               | `/conversations`                               | Listar conversaciones propias.                          |
| `POST`                              | `/messages`                                    | Enviar un mensaje en una conversación.                  |
| `GET`                               | `/messages/:idConversation` · `/messages`      | Mensajes de una conversación y contadores de no leídos. |
| `PATCH`                             | `/messages/:idConversation`                    | Marcar una conversación como leída.                     |
| `POST` · `GET` · `PATCH` · `DELETE` | `/photos`                                      | Subir, listar, reordenar y borrar fotos.                |
| `POST` · `GET` · `DELETE`           | `/interests`                                   | Gestionar intereses del perfil.                         |
| `POST` · `GET`                      | `/files/product` · `/files/product/:imageName` | Subida local de archivos y lectura.                     |
| `GET`                               | `/seed`                                        | Ejecutar el seed de datos de ejemplo.                   |

El gateway de WebSockets recibe el JWT en el handshake y emite `new-message` al destinatario conectado y `clients-updated` con el listado de clientes en línea.

## Calidad y estado del proyecto

- La CI de GitHub Actions ejecuta el lint de ambas apps y su build en cada push a `main` y en cada pull request.
- Los scripts de Jest están configurados, pero **no hay todavía una suite de tests unitarios real**: la CI no los ejecuta.
- Es un proyecto de aprendizaje, no una configuración de producción: el CORS apunta a `http://localhost:5173`, TypeORM usa `synchronize: true` y los secretos viven en archivos `.env` locales ignorados por Git.
- Para probar el match con el seed: inicia sesión como `ana@test.com`, envía una solicitud a `maria@test.com`, cambia de cuenta y envía otra solicitud de vuelta. La conversación aparece con ambos mensajes.

---

Proyecto de aprendizaje de Vue 3 y NestJS · [@ptorresrenau](https://github.com/ptorresrenau)
