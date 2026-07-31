# Heritage Platform Scaffold Specification

> Purpose: This document is the single source of truth for an AI coding agent to scaffold the project.

## Vision

Build a cloud-agnostic, multi-tenant Digital Heritage Platform where each family has its own isolated heritage space (tenant). The platform is API-first, mobile-first (PWA), container-first, and designed to run on Azure, AWS, or locally.

## Monorepo

```text
heritage-platform/
├── apps/
│   ├── web/            # React PWA
│   ├── api/            # NestJS API
│   └── admin/          # Admin portal
├── packages/
│   ├── ui/
│   ├── types/
│   ├── config/
│   └── shared/
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── kubernetes/
├── docs/
└── .github/workflows/
```

## Tech Stack

- React + TypeScript + Vite + PWA
- TailwindCSS + shadcn/ui
- TanStack Query
- NestJS
- Prisma
- PostgreSQL
- Auth0
- Redis + BullMQ
- Docker / Docker Compose
- GitHub Actions

## Domain Modules

- Auth
- Users
- Tenants
- People
- Relationships
- Stories
- Events
- Media
- Documents
- Timeline
- Search
- AI
- Notifications
- Audit

## Backend Structure

```text
src/
  modules/
    auth/
    users/
    tenants/
    people/
    relationships/
    stories/
    events/
    media/
    documents/
    timeline/
    search/
    ai/
    notifications/
    audit/
```

Each module should contain:
- controller
- service
- dto
- entity/model
- repository
- tests

## Multi-tenancy

Every business table must include `tenantId`.

Implement:
- Tenant Guard
- Role Guard
- JWT validation
- Tenant isolation

## Storage

Use provider abstraction.

```text
StorageProvider
├── S3Storage
├── AzureBlobStorage
└── MinIOStorage
```

## Configuration

Read configuration only from environment variables.

### Auth0

```env
AUTH0_DOMAIN=
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
AUTH0_AUDIENCE=
```

### PostgreSQL

```env
DATABASE_URL=
```

### Redis

```env
REDIS_HOST=
REDIS_PORT=
REDIS_PASSWORD=
```

### Storage

```env
STORAGE_PROVIDER=s3

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY=
S3_SECRET_KEY=

AZURE_STORAGE_ACCOUNT=
AZURE_STORAGE_KEY=
AZURE_STORAGE_CONTAINER=
```

### AI

```env
OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_KEY=
```

### App

```env
NODE_ENV=
PORT=3000
APP_URL=
API_URL=
```

## Docker Compose

Provision:
- api
- web
- postgres
- redis
- minio
- mailpit
- pgadmin

## CI/CD

GitHub Actions:
- install
- lint
- test
- build
- docker build

## Acceptance Criteria

The generated scaffold must:
1. Compile successfully.
2. Run locally with `docker compose up`.
3. Support Auth0 JWT validation.
4. Connect to PostgreSQL through Prisma.
5. Include Prisma migrations.
6. Expose `/health`.
7. Include Swagger/OpenAPI.
8. Include logging.
9. Include request validation.
10. Be ready for future Kubernetes deployment.

## Instructions for AI Agent

- Generate all folders and starter files.
- Do not hardcode secrets.
- Use placeholders and `.env.example`.
- Create clean architecture with dependency injection.
- Keep external providers behind interfaces.
- Use TypeScript strict mode.
- Add README instructions for local setup.
