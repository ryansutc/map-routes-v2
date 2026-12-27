**map-routes** is a full-stack app for sharing gps tracklogs of activities ("routes").

- React + TypeScript SPA frontend
- Django REST Framework API backend

## Goal

- A simple app for sharing map routes
- this is a demonstration app only. We don't expect this app to be a fully running scaled production site. We want it secure and live but it doesn't need to have everything.
- We want it to run free (or near free). Design decisions are to favor this, such as storing files on free storage, keeping the database small, and not requiring too heavy processing power.

## Architecture

### Frontend Stack

- see [frontend.md](/frontend/frontend.md)

### Backend Stack

- see [backend.md](/django_backend/backend.md)

### API Client

- Use `openapi-fetch` for typed API requests and TanStack Query for query caching and mutation state.
- The backend OpenAPI document is the contract source. Its committed snapshot is `frontend/docs/schema.json`; generated TypeScript types live in `frontend/src/api/generated/schema.d.ts`.
- After backend API changes, intentionally refresh the snapshot and regenerate types with `pnpm run schema` from `frontend/`. To regenerate from the committed snapshot without a running backend, use `pnpm run schema-types`.
- Keep endpoint calls explicit. Use the configured client in `frontend/src/api/client.ts` and handle `{ data, error, response }` through `frontend/src/api/request.ts` so HTTP failures reject consistently and retain useful status information.
- Preserve per-request bearer token lookup, credentials, timeout behavior, and centralized API error logging when changing the client.
- API DTO aliases in `frontend/src/types/api.ts` should come from generated OpenAPI components rather than generated Zod schemas. Do not add runtime response validation unless a separate product requirement calls for it.
- The Zodios migration is in progress. Until its write and photo phases are complete, legacy Axios/Zodios call sites may remain; follow [the migration plan](docs/plans/openapi-fetch-migration.md) when changing those paths. Remove Zod only after confirming no non-API frontend feature still uses it.

## Portability

The app is currently built on ESRI/ArcGIS (map rendering via `@arcgis/core`, geospatial data stored as GeoJSON items on ArcGIS Online). The architecture should remain portable so that, if needed, the map layer can be swapped to Leaflet or Mapbox and geodata migrated out of ArcGIS Online without rewriting the whole app. Concretely:

- Route geometry is stored as **standard GeoJSON** before uploading to ArcGIS. The canonical data is GeoJSON; ArcGIS Online is just the current host.
- Map components should be thin wrappers over the map library, not deeply coupled to ESRI APIs throughout the codebase.
- The `arcgis_item_id` on a Route is a hosting reference, not the source of truth.

## Terminology

Route - a GPX tracklog shown on the map.

## Agent skills

### Issue tracker

Issues are tracked in this repository's GitHub Issues. See `docs/agents/issue-tracker.md`. Big ideas and their requirements live in the `docs/specs` folder. See `docs/specs/Agents.md` for details.

Specs and their issues, or just groups of interrelated issues are converted into plans.See `docs/plans/AGENTS.md` for details.

### Domain docs

This repository uses a single-context domain-doc layout. See `docs/agents/domain.md`.
