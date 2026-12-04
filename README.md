<div align="center">

# H.I.S.DATA

<p align="center">
  <strong>Hospital Information System <br> clinical record, scheduling, and clinical operations on a single platform</strong>
</p>

<sub> Created by: </sub>
<p align="center">
  <a href="https://github.com/jemcu">Gemima Cerpa</a>
  <a href="https://github.com/">Miguel Centeno</a>
  <a href="https://github.com/jailisita">Jailiss Gómez</a>
  <a href="https://github.com/emilymontec">Emily Monterrosa</a>
</p>

<img src="https://img.shields.io/badge/backend-nestjs-3485F4?style=flat-square">
<img src="https://img.shields.io/badge/frontend-react%2Ftypescript-3485F4?style=flat-square">
<img src="https://img.shields.io/badge/database-postgresql-3485F4?style=flat-square">

</div>

---

H.I.S.DATA is a modular hospital information system (H.I.S): a **modular NestJS monolith** with a **React + TypeScript** frontend and **PostgreSQL/Prisma**. It covers the institution's full operational flow — from patient admission to medication dispensing — with a **single clinical record** and **traceability of every sensitive action**.

It is built from domain modules with explicit boundaries (each module exposes its `Service` and never touches another module's tables), designed for a small team that can grow toward microservices without changing language or framework.

| | |
|---|---|
| **Single clinical record** | notes, diagnoses, and patient progress, with **mandatory auditing of every clinical-record read**. |
| **Scheduling and calendar** | create, reschedule (with history), cancel, and complete; per-practitioner overlap validation. |
| **Clinical care** | medical consultations, emergency care with **manual** triage (never automatic), and nursing with kardex and a medication administration record (MAR). |
| **Hospitalization** | admissions, transfers, discharges, and ward/bed management with availability control. |
| **Diagnostic support** | medical orders that generate laboratory and imaging requests; status flow and result validation/publication. |
| **Pharmacy and inventory** | catalog, batch stock with **FIFO dispensing by expiry date**, and supplies/equipment with IN/OUT/ADJUSTMENT movements. |
| **Audit and roles** | cross-cutting logging of sensitive operations and query access restricted to `AUDITOR`/`ADMIN`. |

Authentication uses short-lived access JWTs with rotating refresh tokens (stored only as hashes), and sensitive roles (`ADMIN`, `AUDITOR`) require a **second factor** by email.

All of it runs on a single clinical record, with traceability of every action.

---

## Functions such as...

<table>
<tr>
<td width="50%" valign="top">

<h3>Clinical staff</h3>

Doctors and nurses work on the **patient's clinical record**: medical consultations, notes and diagnoses, medical orders, emergency care, and medication administration — all in a single chart. Every clinical-record read is audited.

</td>
<td width="50%" valign="top">

<h3>Administration</h3>

Admissions, transfers and discharges, ward and bed management, pharmacy catalog with **FIFO dispensing**, supplies and equipment inventory, and **user and role management** — with auditing of every administrative action.

</td>
</tr>
</table>

---

## Technologies Used

<img src="https://img.shields.io/badge/Node.js-%2B20-3485F4?style=flat-square"> <img src="https://img.shields.io/badge/NestJS-10-3485F4?style=flat-square">
<img src="https://img.shields.io/badge/TypeScript-5-3485F4?style=flat-square"> <img src="https://img.shields.io/badge/React-18-3485F4?style=flat-square">
<img src="https://img.shields.io/badge/Vite-%2B5-3485F4?style=flat-square"> <img src="https://img.shields.io/badge/PostgreSQL-16-3485F4?style=flat-square">
<img src="https://img.shields.io/badge/Prisma-5-3485F4?style=flat-square"> <img src="https://img.shields.io/badge/Docker-Compose-3485F4?style=flat-square">

---

## System Architecture

```text
HISDATA → Users → React frontend (Vite) → NestJS API (/api/v1) → PostgreSQL (Prisma)
```

---

## Installation

```bash
git clone https://github.com/emilymontec/hisdata.git; cd hisdata
```

Clone the repository on your computer and navigate to the project directory. Requirements: **Node.js 20+** and **Docker** (for local PostgreSQL).

### Set environment variables

Create a `.env` file in the project root and add the following variables:

```bash
# .env
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://hisdata:hisdata_dev_password@localhost:5432/hisdata?schema=public
DIRECT_URL=postgresql://hisdata:hisdata_dev_password@localhost:5432/hisdata?schema=public
JWT_ACCESS_SECRET=generate-a-long-random-value
APP_PUBLIC_URL=http://localhost:5173

# Transactional email (optional in dev). Three transports are supported; the service picks one by priority:
#  - Google Apps Script (Web App over HTTPS/443) — recommended for production
#  - Mailgun (HTTP API over HTTPS/443) — alternative for production
#  - SMTP (nodemailer) — alternative for local development
# APPS_SCRIPT_WEBAPP_URL=https://script.google.com/macros/s/AKfycb.../exec
# APPS_SCRIPT_TOKEN=un-secreto-largo-y-aleatorio
MAIL_FROM_EMAIL=notificaciones@tu-dominio.com
MAIL_FROM_NAME=HISDATA

# Mailgun (production alternative):
# MAILGUN_API_KEY=your-private-api-key
# MAILGUN_DOMAIN=your-domain.mailgun.org
# MAILGUN_API_URL=https://api.mailgun.net

# SMTP (development only):
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=465
# SMTP_USER=
# SMTP_PASS=
```

The service picks the transport by priority: **Apps Script** (`APPS_SCRIPT_WEBAPP_URL` + `APPS_SCRIPT_TOKEN`) → **Mailgun** (`MAILGUN_API_KEY` + `MAILGUN_DOMAIN`) → **SMTP**. Email credentials are **optional** in development: without them the backend does not fail, it just logs a warning per attempt. For Gmail SMTP, use `smtp.gmail.com` on port `465` with an **App Password** (requires 2-step verification).

Render's Free plan blocks outbound SMTP (ports 25/465/587), so production must send over HTTPS. The recommended path (no custom domain required) is a **Google Apps Script Web App**: deploy [scripts/google-apps-script-mail.gs](scripts/google-apps-script-mail.gs) (steps in its header) and set `APPS_SCRIPT_WEBAPP_URL` (the `/exec` URL) and `APPS_SCRIPT_TOKEN` (the same secret stored in the script's Script Properties). The email is sent from the Google account that owns the script, so `MAIL_FROM_EMAIL` is only used as **Reply-To** (optional). A personal Gmail account has a quota of ~100 recipients/day (Workspace ~1500). With Mailgun, sandbox domains only deliver to the **Authorized Recipients** configured in the dashboard; verify a custom domain for real delivery.

To use Supabase instead of local PostgreSQL, set `DATABASE_URL` to the project's Transaction pooler URI (port `6543`, with `pgbouncer=true`) and `DIRECT_URL` to its Direct URI. If direct connections are unavailable in your network, use the Session pooler URI (port `5432`) for `DIRECT_URL`. Keep both URLs in the backend environment only; do not commit them or expose them to the frontend. See [docs/despliegue/entornos-y-configuracion.md](docs/despliegue/entornos-y-configuracion.md#conectar-con-supabase) for details.

Set `JWT_ACCESS_SECRET` to a long random value (`openssl rand -hex 64`).

### Install dependencies

```bash
npm install
```

This installs both workspaces (`apps/api` and `apps/web`) from the root `package.json`.

### Configure the database

```bash
npm run db:up                 # optional: starts local PostgreSQL instead of Supabase
npm run db:generate           # generates Prisma Client using the root .env
npm run db:validate           # validates the schema and environment variables
npm run db:migrate            # applies development migrations
npm run db:seed               # base roles + seeded administrator user
```

### Execute

```bash
npm run dev:api   # API:      http://localhost:3000/api/v1
npm run dev:web   # Frontend: http://localhost:5173
```

> The app will be available at: http://localhost:5173

Interactive API documentation (outside production): http://localhost:3000/api/docs
Seeded user (development only): `admin@hisdata.local` / `CambiarEsta123!` — the system requires a password change on first sign-in.

The seed also creates demo users for the remaining roles (development only, no password change required), so you can verify cross-area information sharing:

| Role | Email | Password |
| --- | --- | --- |
| MEDICO | `medico@hisdata.local` | `MedicoDemo123!` |
| ENFERMERIA | `enfermeria@hisdata.local` | `EnfermeriaDemo123!` |
| ADMINISTRATIVO | `administrativo@hisdata.local` | `AdminDemo123!` |
| AUDITOR | `auditor@hisdata.local` | `AuditorDemo123!` |

The seed prints a demo admission ID (patient Carlos Mendoza). Paste it into the **Nursing** module: a nurse registers vital signs and, because the view self-refreshes every few seconds, a doctor viewing the same admission sees the update almost live.

### Deploy on Render

The Render Blueprint deploys the API as a Docker service and the frontend as a static site. Configure its secrets in Render, not in Git; see [docs/despliegue/render.md](docs/despliegue/render.md).

---

## File Structure

```bash
   HISDATA
      │
      ├── apps/
      │   ├── api/                       # NestJS backend (modular monolith)
      │   │   ├── prisma/                # schema, migrations, seed
      │   │   └── src/
      │   │       ├── common/            # guards, filters, decorators, mail, prisma
      │   │       └── modules/           # one folder per domain (auth, patients, ...)
      │   └── web/                       # React + TypeScript frontend (Vite)
      │       └── src/
      │           ├── components/        # layout and UI kit
      │           ├── context/           # authentication context
      │           ├── pages/             # one screen per module
      │           └── services/          # API clients
      │
      ├── infrastructure/
      │   └── containers/                # docker-compose for local PostgreSQL
      │
      └── docs/                          # architecture, modules, deployment, operations
```

---

## License

This project is academic in nature, and **no license would be defined**.

---

<p align="center">
  <strong>One clinical record, with traceability of every action.</strong>
</p>