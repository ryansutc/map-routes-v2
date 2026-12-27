# Frontend API Type Generation

The frontend is migrating from Zodios to `openapi-fetch`. The backend OpenAPI document remains the API contract source. See [the migration plan](docs/plans/openapi-fetch-migration.md) for the staged work and compatibility requirements.

## Current pipeline

```text
Django REST Framework
        │
        ▼
 /api/schema/?format=json
        │  pnpm run schema-fetch
        ▼
frontend/docs/schema.json   (committed OpenAPI snapshot)
        │  pnpm run schema-types
        ▼
frontend/src/api/generated/schema.d.ts
        │
        ├── `paths` types used by `openapi-fetch`
        └── `components["schemas"]` used by DTO aliases in `src/types/api.ts`
```

The configured client is in `frontend/src/api/client.ts`. It applies the backend base URL, credentials, per-request bearer token lookup, timeout, and API error logging. `frontend/src/api/request.ts` handles `openapi-fetch` result objects and exposes typed errors to callers. TanStack Query continues to own query caching and mutation state.

## Commands

Run commands from `frontend/`.

To regenerate types offline from the committed schema snapshot:

```bash
pnpm run schema-types
```

After a backend API change, refresh the snapshot from a running local backend and regenerate types:

```bash
pnpm run schema
```

`schema` runs `schema-fetch` followed by `schema-types`. Review both the snapshot and generated type diff when updating the API contract. Normal builds and CI should use the committed snapshot and must not require a running backend.

## Migration status

Route list/detail reads, GPX parsing, auth status, and logout use the new client. Route writes and remaining photo operations are still being migrated; legacy Axios/Zodios call sites and generated Zodios files remain until the later plan phases remove them. The old `schema-zod-to-json` and `schema-json-to-ts` scripts are not part of the new generation workflow and are scheduled for removal in the documentation cleanup phase.
