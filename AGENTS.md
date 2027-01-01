# Arkivel contributor instructions

Read `docs/modules-and-collections.md` before adding anything and `.agents/design.md` before touching the interface.

- **Core** is fixed. Articles, wiki links, search, spaces (categories), tags, revisions, users, sessions, permissions, audit, admin, settings, the command palette and reader skins are shared.
- **Modules** add capabilities. Use `src/modules/registry.ts` for module resolution. A module never imports another module. Compose them in routes, presets, `src/documentation/` or `src/media/`. Check whether a collection template covers the need before adding any table.
- **Presets** in `src/presets/` choose a shell and default modules and offer collection setup. `ARKIVEL_PRESET` defaults to `wiki`. Changing it never writes data. Keep `/admin/setup` additive and transactional. Preserve custom collections and module choices. Examples require explicit opt-in.

The wiki and docs shells share four built-in skins (`folio`, `wiki`, `editorial`, `compact`) and a per-user choice in settings. Skins may vary layout, typography, density and component presentation. Keep behavior, accessibility and permissions consistent across skins. The media shell owns its dark coral design and uses the same database, accounts and admin. Instance branding belongs in runtime settings. No executable themes, third-party plugins or marketplace. Live collaboration, gamification and social feeds remain outside the product. AI is optional and behind a key, only for media mood picks with a local fallback.

## Safety

- Never run `prisma db push`, `--accept-data-loss`, `DROP ... CASCADE`, or a destructive migration against an existing database.
- Schema changes are migrations: edit `prisma/schema.prisma`, generate with `npm run db:migrate` against a branch database, review the SQL under `prisma/migrations/`, and ship it with the code; `npm run db:deploy` applies pending migrations (the Docker image runs it on start).
- Back up and restore-rehearse before any physical schema deletion.
- Builds generate the Prisma client but do not migrate production.
- Keep independently operated instances and their secrets isolated.

## Development

```bash
npm install
npx prisma generate
npm run dev
```

Before delivery, run:

```bash
npm run lint
npm test
npm run build
npm run release:docs-sync
```

Prefer deletion and existing primitives over new abstractions. Update the relevant docs with behavior, API, schema, or deployment changes. Keep commits concise, detailed, and lowercase.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
