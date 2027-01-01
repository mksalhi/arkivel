# architecture

Arkivel is one Next.js application. `ARKIVEL_PRESET` selects a starting interface and module defaults. An instance has one PostgreSQL database, its own accounts, and its own configuration.

## application

The core owns articles, revisions, links, spaces, tags, search, identity, permissions, audit and settings. Server components and route handlers reach PostgreSQL through Prisma (`src/lib/prisma.ts`).

Modules add capabilities. The [registry](../src/modules/registry.ts) resolves the selection for the request, the client provider and admin setup. The collections module owns typed schemas, items and views on three generic tables.

[Presets](../src/presets/index.ts) select a wiki, documentation or media shell. `src/documentation/` and `src/media/` compose the underlying data for their pages. The [setup transaction](../src/presets/setup.ts) creates missing collections and enables only the modules needed for an addition. See [core, modules and presets](modules-and-collections.md).

Uploads go to local disk (`ARKIVEL_STORAGE=local`) or an S3-compatible bucket (`ARKIVEL_STORAGE=s3`) and are served through `/api/files/...` with the instance's access checks.

## presentation

The wiki and docs shells build pages with the [UI SDK](ui.md). Its page layout owns the trail, footer and optional context panel. Modules supply their own data and actions.

The request resolves the skin from the reader cookie, then the saved user preference, then `NEXT_PUBLIC_ARKIVEL_SKIN`. The four skins share components, editors, permission checks, and collection behavior and differ only in presentation. The media shell has its own design.

Branding comes from build-time `NEXT_PUBLIC_*` values; their defaults live in `src/lib/config.ts`.

## identity

Local passwords and optional GitHub or Google OAuth both create an Arkivel database session. Personal access tokens resolve to the same user and role. Roles are viewer, editor, and admin. See [authentication](authentication.md).

## build and deploy

Builds generate the Prisma client and compile Next.js to a standalone server. They never migrate a database. The container runs `prisma migrate deploy` on start; other hosts run `npm run db:deploy` before serving traffic. See [deploy/](../deploy/README.md).

`npm run api:reference` exports the API contract, OpenAPI document, and route inventory as JSON with the version and commit, for documentation sites that live outside this repository.
