# Architecture Notes

- Multi-tenant API and web apps in one monorepo.
- Tenant isolation enforced via JWT and tenant guard.
- Storage provider abstraction supports S3, Azure Blob, and MinIO.
- Docker Compose provides local parity for core dependencies.
