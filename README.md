# Murmuri

WebApp de mensajería que conecta a los usuarios entre sí mediante solicitudes:
mientras no hay **dos solicitudes cruzadas**, no se abre ninguna conversación.
Los mensajes se reciben en tiempo real a través de WebSockets.

## Estructura

```
├── apps/
│   ├── api-server/   # API REST + WebSockets (NestJS)
│   └── web-app/     # SPA (Vue 3 + Vite)
├── packages/
│   └── shared/       # Tipos e interfaces compartidos entre ambas apps
└── .github/workflows/ # CI (lint, tests y build)
```

## Requisitos

- Node.js >= 22
- npm
- Docker (solo para levantar la base de datos en local)

## Desarrollo

1. Instalar las dependencias (instala los *workspaces*):

   ```bash
   npm install
   ```

2. Crear un archivo `.env` a partir de la plantilla (en la raíz del repositorio):

   ```bash
   cp .env.template .env
   ```

   El archivo `.env` contiene las variables de ambos apps (backend y frontend).

3. Levantar la base de datos:

   ```bash
   docker compose up -d
   ```

   Los datos se guardan en la carpeta `postgres/` de la raíz del repositorio.
   Si ya tenías una carpeta de datos en otra ubicación, muévela allí (o
   ajusta la ruta del volumen en `docker-compose.yaml`).

4. Arrancar la API y el frontend (dos procesos independientes):

   ```bash
   npm run dev --workspace=api-server
   npm run dev --workspace=web-app
   ```

   - Frontend: <http://localhost:5173>
   - API: <http://localhost:3000>

## Build y despliegue

- Compilar cada app:

  ```bash
  npm run build --workspace=api-server
  npm run build --workspace=web-app
  ```

- El despliegue consiste en ejecutar los dos procesos compilados por separado
  (la API sirve bajo `/api` y los WebSockets por `/socket.io`, mientras que el
  frontend es una SPA servida estática).

## Tests

```bash
npm test --workspace=api-server
```
