# OpenPhD

OpenPhD is fundamentally an apprenticeship in creating new knowledge, not just learning existing knowledge. Unlike bachelor's or master's programs, the goal is to answer a question that nobody has answered before and defend that contribution before experts without an external authority body to approve your works.

This repository is a fully self hosted research paper publishing platform. Authors publish on their own authority: they create a paper, upload a manuscript, submit it for self review, sign a self approval attestation, and publish. No third party authority approves the work. An optional admin dashboard provides platform oversight (stats, users, papers, attestation log).

## Tech stack

- Frontend: Next.js + TypeScript (App Router, CSS Modules, no Tailwind), Lucide icons only, black and white theme, Plus Jakarta Sans for titles and Inconsolata for text.
- Backend: NestJS + TypeScript with the Fastify adapter.
- Database: MySQL (managed via phpMyAdmin).
- Caching: Redis.

## Project layout

```
OpenPhD/
  backend/      NestJS + Fastify API (TypeORM + MySQL, ioredis + Redis)
    DB.sql      final single SQL file to run in the phpMyAdmin SQL editor
    src/
      entities/         TypeORM entities
      modules/          auth, users, papers, uploads, admin, health
      common/           redis + cache services
      migrations/       TypeORM migration (alternative to DB.sql)
      data-source.ts    DataSource for the TypeORM CLI
  frontend/    Next.js app (client view + author workspace + admin dashboard)
    src/
      app/              routes: papers, auth, workspace, admin
      components/       shared UI
      lib/              api client, auth context, types, config
```

## Prerequisites

- Node.js 22+
- MySQL 8 (reachable from phpMyAdmin)
- Redis

## 1. Database

Open phpMyAdmin, select the SQL tab, and run the single file `backend/DB.sql`. It creates the `openphd` database, all tables, and seeds a default admin account:

- Email: `admin@openphd.local`
- Password: `ChangeMe!2025` (change it after first sign in)

If you prefer the TypeORM CLI instead of phpMyAdmin, from `backend/` run `npm run migration:run` (it reads `.env`).

## 2. Backend

```bash
cd backend
cp .env.example .env        # then edit DB_USER / DB_PASSWORD to match your phpMyAdmin MySQL credentials
npm install
npm run start:dev           # API at http://localhost:4000/api
```

Verify: `curl http://localhost:4000/api/health` should report `redis: up`.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # app at http://localhost:3000
```

If your backend runs somewhere other than `http://localhost:4000/api`, edit `frontend/src/lib/config.ts` (`apiBaseUrl` and `backendOrigin`).

## What is included now

- Client view: browse published papers (search, field filter, sort, pagination) and read a paper with embedded PDF, abstract, keywords, authors, self approval attestation, version history, and download.
- Author workspace: create a draft, upload PDF and source, submit for self review, sign a self approval attestation, publish with an auto generated DOI, create new versions, and archive. A visual workflow stepper tracks draft to submitted to self approved to published.
- Admin dashboard: overview KPIs, papers by status, top fields, papers management (search, filter, feature, archive), users management (role and active toggles), and the attestation log.
- The landing page is intentionally not built yet (per request) and will be added next.

## API surface (summary)

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`
- `GET /api/users/me`, `PATCH /api/users/me`, `GET /api/users/:id`
- `GET /api/papers` (public, query: page, limit, q, field, author, sort), `GET /api/papers/:id` (public published), `GET /api/papers/:id/download`
- `GET /api/papers/mine`, `POST /api/papers`, `PATCH /api/papers/:id`, `GET /api/papers/:id/detail`, `POST /api/papers/:id/submit`, `POST /api/papers/:id/attest`, `POST /api/papers/:id/publish`, `POST /api/papers/:id/versions`, `POST /api/papers/:id/archive`, `DELETE /api/papers/:id`
- `POST /api/uploads/pdf`, `POST /api/uploads/source`, `POST /api/uploads/avatar`
- `GET /api/admin/stats`, `GET /api/admin/users`, `GET /api/admin/papers`, `GET /api/admin/attestations`, `PATCH /api/admin/users/:id/role`, `PATCH /api/admin/users/:id/active`, `POST /api/admin/papers/:id/feature`, `POST /api/admin/papers/:id/archive`
- `GET /api/health`
