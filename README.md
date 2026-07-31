# Heritage Platform

Cloud-agnostic, multi-tenant Digital Heritage Platform scaffold.

## Stack

- React + TypeScript + Vite PWA
- NestJS API
- Prisma + PostgreSQL
- Redis + BullMQ
- Auth0 JWT
- Docker Compose

## Monorepo Structure

- apps/web: React PWA
- apps/api: NestJS API
- apps/admin: Admin portal
- packages/ui: UI package
- packages/types: Shared types
- packages/config: Config package
- packages/shared: Shared helpers
- infrastructure: Docker, Nginx, Kubernetes manifests

## Local Setup

1. Copy environment file:
   - `cp .env.example .env` (or duplicate in your editor)
2. Install dependencies:
   - `npm install`
3. Start local infrastructure and apps:
   - `docker compose up --build`

## API Endpoints

- Health: `/health`
- Swagger: `/api/docs`

## Prisma

- Schema: `apps/api/prisma/schema.prisma`
- Initial migration: `apps/api/prisma/migrations/202607310001_init/migration.sql`

## Notes

- No secrets are hardcoded.
- All runtime configuration is environment variable driven.
- Storage provider selection is controlled by `STORAGE_PROVIDER`.