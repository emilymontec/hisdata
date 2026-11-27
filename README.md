# HISDATA

Sistema de información hospitalario integral — monolito modular construido con NestJS + TypeScript + PostgreSQL (backend) y React + TypeScript (frontend).

Ver las decisiones de arquitectura en `docs/arquitectura/decisiones/` y lo que está deliberadamente fuera de alcance en `docs/gestion/decisiones-pendientes.md`.

## Requisitos

- Node.js 20+
- Docker (para PostgreSQL local)

## Puesta en marcha local

```bash
# 1. Variables de entorno
cp .env.example .env
# Editar .env si es necesario (JWT_ACCESS_SECRET, etc.)
# Las credenciales de Mailjet (MAILJET_API_KEY/MAILJET_API_SECRET) son OPCIONALES en desarrollo:
# sin ellas, el backend no envía correos reales pero tampoco falla (ver ADR-005).

# 2. Instalar dependencias (workspaces: apps/api y apps/web)
npm install

# 3. Levantar PostgreSQL
npm run db:up

# 4. Generar cliente Prisma y aplicar migraciones (ya existen en prisma/migrations/,
#    este comando solo las ejecuta; no vuelvas a pasar --name salvo que edites schema.prisma
#    y Prisma te pida generar una migración nueva)
cd apps/api
npx prisma generate
npx prisma migrate dev
cd ../..

# 5. Cargar datos base (roles, usuario administrador de arranque, catálogos CIE-10/CUPS iniciales)
npm run db:seed

# 6. Levantar backend y frontend (en dos terminales)
npm run dev:api
npm run dev:web
```

- API: http://localhost:3000/api/v1
- Documentación OpenAPI (solo en desarrollo): http://localhost:3000/api/docs
- Frontend: http://localhost:5173

**Usuario de arranque (solo desarrollo):** `admin@hisdata.local` / `CambiarEsta123!` — el sistema obliga a cambiar la contraseña en el primer ingreso.

## Estructura del repositorio

```
HISDATA/
├── apps/
│   ├── api/     # Backend NestJS (monolito modular, ver ADR-002)
│   └── web/     # Frontend React + TypeScript
├── infrastructure/
│   └── containers/   # docker-compose de desarrollo
├── docs/        # Documentación del proyecto (ver docs/proyecto, docs/arquitectura, docs/gestion)
```

## Frontend

El frontend (`apps/web`) ya usa el **sistema visual oficial** (estilo Jira/Atlassian, paleta `#3485F4`/`#08B3D6`/blanco — ver `docs/diseno/sistema-visual.md`) y cubre los 16 módulos no excluidos. Funcionalmente sigue siendo incremental: varias pantallas tienen limitaciones explícitas documentadas en cada página y en `docs/proyecto/roadmap.md` (ej. sin selector de profesional en Citas, sin pantalla de dispensación en Farmacia).

## Módulos implementados en esta versión

Auth/usuarios, pacientes, citas, historia clínica (estructura básica), consultas médicas, enfermería, admisiones/traslados/egresos, órdenes médicas, laboratorio, imagenología, prescripciones, farmacia, inventario, certificados/remisiones, notificaciones (canal interno), auditoría.

**Deliberadamente fuera de esta versión:** facturación, integraciones externas, portal del paciente, reportes avanzados. Ver `docs/gestion/decisiones-pendientes.md` para el detalle de por qué y qué se necesita para habilitarlos.

## Seguridad aplicada

- Contraseñas con bcrypt (nunca texto plano); refresh/reset tokens almacenados solo como hash.
- JWT de acceso de corta duración + refresh tokens rotativos.
- Autorización por rol validada siempre en el servidor (`RolesGuard`), nunca solo en el frontend.
- Auditoría obligatoria de operaciones sensibles, incluida toda lectura de historia clínica.
- Filtro global de excepciones: nunca se exponen stack traces ni detalles internos al cliente.
- Migraciones de base de datos versionadas con Prisma.
