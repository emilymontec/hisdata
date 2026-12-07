# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

## [0.2.0] - 2026-12-06

### Añadido
- Página de inicio pública (`/bienvenida`) ampliada con cuatro secciones nuevas:
  cifras de la plataforma, "Sobre la plataforma", preguntas frecuentes y contacto
  institucional, manteniendo el sistema visual existente (sin dependencias nuevas).
- Seis íconos nuevos en el set propio de UI (`clock`, `map-pin`, `mail`, `phone`,
  `activity`, `layers`) para soportar las secciones anteriores.
- Documentación de límites por módulo: un documento por cada uno de los 19 módulos
  implementados en `docs/modulos/`, con sección explícita de "Limitaciones y
  exclusiones" que distingue lo que depende de una **herramienta externa** (equipo
  médico, pasarela, catálogo oficial) de lo que depende de una **aprobación**
  regulatoria/clínica/tarifaria pendiente.
- `docs/gestion/decisiones-pendientes.md` reescrito como documento central con dos
  tablas (dependencia externa / aprobación pendiente) que cubren todos los módulos,
  incluyendo los que siguen fuera de alcance (facturación, portal del paciente,
  reportes avanzados, integraciones externas reales).
- `docs/proyecto/alcance-y-limitaciones.md` como resumen ejecutivo del alcance
  actual y sus límites.
- Recreación de `docs/arquitectura/decisiones/ADR-001-seleccion-stack.md` y
  `ADR-002-estilo-arquitectura.md`, referenciados por `AGENTS.md` pero ausentes del
  repositorio.

### Nota
- Esta entrada documenta y pone al día el estado real del código ya existente
  (Mailjet para correos, módulo de Urgencias, Enfermería ampliada con kardex/MAR,
  Certificados con consentimiento informado y epicrisis, estructura física de
  pabellones/camas, catálogos CIE-10/CUPS, lista de espera de citas), que no había
  quedado reflejado en el changelog desde la versión 0.1.0.

## [0.1.0] - 2026-10-28

### Añadido
- ADR-001: selección de stack (NestJS + React/TypeScript + PostgreSQL/Prisma).
- ADR-002: estilo de arquitectura (monolito modular) con criterios explícitos para una futura extracción a microservicios.
- Esquema de base de datos completo (Prisma) para todos los módulos técnicamente viables, excluyendo deliberadamente facturación e integraciones (ver `docs/gestion/decisiones-pendientes.md`).
- Backend NestJS con los siguientes módulos funcionales: autenticación, usuarios, pacientes, citas, historia clínica, consultas médicas, enfermería, admisiones/traslados/egresos, órdenes médicas, laboratorio, imagenología, prescripciones, farmacia, inventario, certificados/remisiones, notificaciones, auditoría.
- Infraestructura transversal: guard de autenticación JWT con soporte `@Public()`, guard de autorización por rol (`RolesGuard`), filtro global de excepciones sin fuga de información sensible, servicio de auditoría reutilizable.
- Seed inicial de roles y usuario administrador de arranque (credenciales de desarrollo, con cambio de contraseña forzado en el primer ingreso).
- Scaffold de frontend (React + TypeScript + Vite): autenticación con refresh automático, layout principal, página de inicio de sesión, rutas protegidas, sistema de diseño propio.
- `docker-compose.yml` y `Dockerfile` para desarrollo local.

### Explícitamente fuera de esta versión
- Facturación y administración (pendiente de reglas tarifarias/contables aprobadas).
- Integraciones e interoperabilidad externa (pendiente de contratos reales).
- Portal del paciente y reportes/analítica avanzada (dependen de que los módulos base estén en uso real).

### Pendiente técnico conocido
- Validar `schema.prisma` con `npx prisma validate` y generar la primera migración (`prisma migrate dev`) en un entorno con acceso a red/npm, no disponible en el entorno de generación de este código.
- Pruebas automatizadas (unitarias/integración) aún no incluidas.
- Pipeline de CI (`.github/workflows/`) aún no incluido.
