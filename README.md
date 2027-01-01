# arkivel

Arkivel is a self-hosted app for writing, linking and finding information. The **core** gives every instance pages, search, history, accounts and permissions. **Modules** add capabilities such as uploads, structured collections or media discovery. A **preset** chooses the starting interface, the default modules and the collections an admin can create.

## choose a preset

[Explore the six read-only examples](https://arkivel.com/#examples) or [build an example locally](examples/README.md).

Set `ARKIVEL_PRESET` when building and running the app. A plain wiki is ready immediately. For the other presets, open **Admin → Setup** (`/admin/setup`), review the changes and choose **Finish setup**. Examples are opt-in.

| `ARKIVEL_PRESET` | Home page | What setup creates |
| --- | --- | --- |
| `wiki` (default) | Knowledge base | Nothing |
| `docs` | Versioned documentation | A reading index for published articles |
| `media` | Film and series library | A watchlist and linked episodes |
| `notes-and-tasks` | Knowledge base | Tasks and a reading list |
| `course-workspace` | Knowledge base | Courses and linked coursework |
| `team-knowledge-base` | Knowledge base | An empty task board |

You can combine them. For example, on a wiki, add **Media library** in Setup and then **Course workspace**. You keep wiki search and every enabled module, gain discovery at `/discover` and can track both shows and coursework. Changing the deployment preset alone never writes data.

Open **Modules** in Setup to change the selection. A saved selection takes precedence over `ARKIVEL_MODULES` and the preset defaults. **Reset to defaults** clears that selection and leaves collections intact. See [modules and presets](docs/modules-and-collections.md).

The media library works without keys using the bundled catalogue and local mood matching. Optional keys enable TMDB discovery, OMDb ratings and Claude-assisted mood picks. See [.env.example](.env.example).

Wiki and docs default to [Folio](docs/ui.md#reader-skins), with a top bar, bottom tabs on phones and a Focus button for reading. Set `NEXT_PUBLIC_ARKIVEL_SKIN` to `wiki`, `editorial` or `compact` to change it. Readers can choose their own skin in settings. Press `⌘K` / `Ctrl+K` for the command palette.

## api

Personal access tokens inherit the owner's role. Create one at `/settings/tokens` and send `Authorization: Bearer ark_…`. The `api` module adds the [public v1 read endpoints](docs/api.md) and the generated reference at `/api-docs`. Set `ARKIVEL_API_CORS_ORIGINS` to allow token requests from other browser origins.

## local setup

Requirements: Node.js 24 LTS, PostgreSQL, and npm.

```bash
git clone https://github.com/mksalhi/arkivel.git
cd arkivel
npm install
cp .env.example .env
npm run db:deploy
# create an owner using the command in docs/authentication.md
npm run dev
```

`npm run db:deploy` applies the migrations under `prisma/migrations` (a fresh database gets the full schema; an existing one gets only what is pending). Never `prisma db push` against an existing database — change `prisma/schema.prisma`, generate a migration with `npm run db:migrate` against a branch database, review the SQL, and ship it with the code.

To populate a fresh local database with a realistic demo dataset (categories, tags, cross-linked articles, and semantic relations), run `npm run seed:demo`. The seed is idempotent — it upserts by slug and name, so re-running it is safe.

The application opens at `http://localhost:3000`.

Create the first administrator using [owner setup](docs/authentication.md). Registration is closed by default; opening it only creates viewers after an owner exists.

## required configuration

```dotenv
DATABASE_URL=postgresql://user:password@host:5432/database
NEXT_PUBLIC_BASE_URL=https://wiki.example.com
ARKIVEL_PRESET=wiki
ARKIVEL_REGISTRATION=closed
```

Optional variables include OAuth credentials, S3 storage, and public brand assets. See [.env.example](.env.example).

Set `ARKIVEL_PRESET` and every `NEXT_PUBLIC_*` value before building. Public URLs, branding, the default skin, and generated metadata must use the same values at build time and runtime. Rebuild after changing them. Database credentials, module selection, storage settings, and OAuth secrets remain runtime settings. GitHub OAuth uses `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`; outside Compose, set `NEXTAUTH_URL` to the public origin when enabling OAuth.

## deploy

Copy `.env.example` to `.env`, edit the deployment settings, then run from the repository root:

```bash
docker compose -f deploy/docker/compose.yml --env-file .env up -d --build
```

Compose builds the image with the public settings, starts PostgreSQL, applies pending migrations, and serves on port 3000. It uses its own database URL instead of `.env`'s `DATABASE_URL`; that value is for running the app directly against your own database. Rerun with `--build` after changing public settings.

Everything deployment-related lives in [deploy/](deploy/README.md): the Dockerfile and Compose stack, a VPS overlay with automatic HTTPS, and configs for Fly, Railway, Render, and notes for Vercel. All of them run the same image.

## commands

```bash
npm run lint
npm test
npm run test:e2e
npm run build
npm run release:docs-sync
npm run seed:demo
```

## documentation

- [deploying](deploy/README.md)
- [owner setup and authentication](docs/authentication.md)
- [private instances, storage, and backups](docs/private-self-hosting.md)
- [documentation preset](docs/documentation-mode.md)
- [api v1](docs/api.md)
- [maintainer guide](docs/maintainer-guide.md)
- [architecture](docs/architecture.md)

Every instance also serves a user guide at `/help` and the feature list at `/features`; the generated api reference at `/api-docs` is there when the `api` module is enabled. The full index is [docs/index.md](docs/index.md).

License: MIT.
