# Frontend API

The backend OpenAPI document is the API contract source. Its committed snapshot
is `frontend/docs/schema.json`; generated TypeScript declarations live in
`frontend/src/api/generated/schema.d.ts`.

## Request flow

`frontend/src/api/client.ts` configures `openapi-fetch` with the backend URL,
credentials, per-request bearer token lookup, timeout, and API error logging.
`frontend/src/api/request.ts` unwraps the client's `{ data, error, response }`
result and throws `ApiError` for failed requests. TanStack Query owns query
caching and mutation state.

Photo uploads use `frontend/src/api/uploadPhoto.ts`, a small multipart `fetch`
helper because the current OpenAPI schema omits the upload request body. It
uses the same timeout helper, bearer token lookup, credentials, and error
convention as the typed client.

DTO aliases in `frontend/src/types/api.ts` refer to generated OpenAPI
components. API responses are not runtime-validated.

## Type generation

Run commands from `frontend/`.

Regenerate declarations from the committed snapshot without a running backend:

```bash
pnpm run schema-types
```

After a backend API change, refresh the snapshot from a running local backend
and regenerate declarations:

```bash
pnpm run schema
```

Review the snapshot and generated type diff when updating the API contract.
Normal builds and CI use the committed snapshot and do not require a running
backend.
