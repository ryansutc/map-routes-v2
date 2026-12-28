# Replace Zodios with openapi-fetch

## Goal

Replace the frontend's Zodios client and generated Zod runtime schemas with a small `openapi-fetch` client typed by `openapi-typescript`. Keep TanStack Query as the data-fetching layer and make request/response validation a compile-time concern only. Preserve existing API behavior, including authentication, credentials, timeouts, multipart photo uploads, and user-visible error handling.

## Scope and decisions

- Use the backend's OpenAPI document as the source for generated TypeScript types. The current workflow fetches `/api/schema/?format=json` into `frontend/docs/schema.json`; retain a reproducible fetch-and-generate workflow.
- Generate a `paths` type with `openapi-typescript`; create the client with `openapi-fetch`.
- Keep endpoint calls explicit in hooks and mutations, with TanStack Query continuing to own caching and mutation state.
- Keep Zod only if a non-API frontend feature still uses it after the migration. Remove Zod and its transitive dependencies from the frontend only when no runtime or type-level Zod usage remains.
- Do not change backend API behavior or endpoint shapes as part of this plan.
- Treat the committed OpenAPI schema as a snapshot. Regeneration should be an intentional step after backend API changes, and CI/build should not depend on a running backend.

## Phase 1: Establish generated API types and client

1. Add `openapi-fetch` and `openapi-typescript`.
2. Replace the Zodios generation scripts with scripts to fetch the OpenAPI JSON and generate a TypeScript `paths` declaration from it.
3. Place generated output under a clearly named API types path (for example, `src/api/generated/schema.d.ts`) and add a header/comment describing its source and regeneration command.
4. Add a typed fetch client module configured with `BACKEND_DOMAIN`, `API_TIMEOUT`, credentials, and the current bearer token behavior. Confirm how `openapi-fetch` handles `credentials`, headers, and abort signals; preserve the existing request timeout explicitly if the library does not provide one.
5. Preserve global API error logging where appropriate, or centralize equivalent handling at the client boundary without changing the error shape callers rely on.
6. Verify schema generation against the committed schema snapshot and inspect generated operation names and parameter/body types before converting callers.

**Review outcome:** the app has a generated `paths` type and one configured typed client; generation works offline from the committed schema.

## Phase 2: Migrate read and auth requests

1. Convert route list/detail and GPX parse hooks to `openapi-fetch` calls, preserving TanStack Query keys, stale times, cache behavior, and response data shape.
2. Convert auth status and logout calls, preserving the current session initialization and logout behavior.
3. Define or infer DTO aliases from generated operation response/request types in `src/types/api.ts`; remove imports from generated Zod schemas.
4. Handle `openapi-fetch` result objects (`data`, `error`, `response`) deliberately. Keep failure behavior consistent with current callers, and provide useful typed errors without introducing runtime response validation.
5. Update mocks in affected component/hook tests to reflect the new client boundary.

**Review outcome:** route reads, GPX parsing, and auth flows use the new client with matching behavior and compile-time request/response types.

## Phase 3: Migrate writes and photo operations

1. Convert route create/update/delete and photo metadata mutations to typed `openapi-fetch` methods, preserving query invalidation and mutation success/error UX.
2. Keep multipart photo upload behavior working. Use the typed client if the schema and API support it cleanly; otherwise keep a small direct `fetch`/Axios upload helper while sharing auth, credentials, timeout, and error conventions.
3. Review optional, nullable, enum, and multipart fields in generated types against actual DRF behavior. Adjust backend schema generation only if the current schema is inaccurate, and regenerate types after any backend schema change.
4. Update tests and mocks for write operations, including partial updates and delete flows.

**Review outcome:** route create/update/delete and photo metadata update/delete use the typed client. Photo uploads use a shared multipart helper because the current OpenAPI schema omits their request body; the helper retains per-request bearer auth, credentials, timeout, and centralized API error logging.

## Phase 4: Remove Zodios and align frontend docs

1. Remove `@zodios/core`, `openapi-zod-client`, the Zodios cleanup script, generated Zodios output, and obsolete schema conversion scripts.
2. Remove `zod` only if the migrated frontend has no remaining Zod use; otherwise document its remaining non-API purpose.
3. Update `frontend.md`, package scripts, lockfile, and any tests or docs that mention Zodios or Zod-based API validation.
4. Search the frontend for `zodios`, `django_generated`, and API-response Zod parsing to confirm no obsolete path remains.
5. Run the existing frontend typecheck, lint, unit tests, and production build. Manually inspect the generated diff and verify API calls against the local DRF schema/backend where available.

**Review outcome:** no Zodios runtime or generated Zod API schemas remain; the frontend uses OpenAPI-generated DTO types, and docs and scripts describe the new workflow.

## Risks and notes

- `openapi-fetch` returns a result object rather than the direct payload returned by Zodios. Callers must consistently unwrap `data` and handle `error`.
- Some existing response DTOs may reflect Zod coercion/default behavior. Removing runtime validation means those transformations disappear; identify and preserve any relied-on transformations explicitly in ordinary application code.
- The OpenAPI document may omit or inaccurately describe multipart upload details, optional fields, or error responses. Validate those contracts during the migration and address schema drift separately where possible.
- Auth token lookup currently occurs per request through an Axios interceptor. The new client must read the current token for every request rather than capturing it when the client is created.
