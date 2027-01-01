# changelog

## 2.0.0

### upgrade from 1.1.0

- **Breaking** Replace `ARKIVEL_SITE_MODE` with `ARKIVEL_PRESET` and rebuild. An unset preset starts a wiki. Docs and media have new module defaults. Saved module selections still apply.
- **Breaking** Use `/admin/setup` and `/api/admin/setup` in place of the kits and modules admin pages and endpoints. The public v1 API and database schema are unchanged.
- **Breaking** The Dockerfile and Compose file moved to `deploy/docker/`. [Keep your project name and database settings](deploy/docker/README.md#upgrade-from-110) to reuse existing volumes.
- The dedicated Vercel build and Blob storage paths were removed. Use [persistent storage](deploy/vercel/README.md) for uploads.

### changes

- Combine six presets in Setup. Preview new collections, views, links, optional examples and required module changes before applying them in one transaction.
- Read and edit in the same column in Folio. Collapse the sidebar or jump to a heading from the outline.
- Wiki and Docs share layouts, lists, filters and form controls. Preview the [UI SDK](docs/ui.md) at `/ui` during development.
- Branding defaults live in `src/lib/config.ts`. Settings retain the skin preference. The `ADMIN_SECRET` development bypass, unused modes and `NEXT_PUBLIC_APP_VERSION` were removed.
- Find [deployment guides](deploy/README.md) under `deploy/` and the user guides at `/help` and `/features`.

## 1.1.0

- add private-instance read access with a login-only shell and revocable session checks
- add private local and S3-compatible uploads, safe download headers, and persistent Compose storage
- add operator member setup while registration stays closed
- add checksummed backups, guarded restore rehearsal, and container release automation

## 1.0.0

Initial public release.

- rich-text articles, wiki links, search, revisions, import, and export
- wiki, versioned documentation, and film/series library modes on one backend
- folio, wiki, editorial, and compact skins with light/dark themes and reader preferences
- documentation versions, sections, topic-preserving navigation, and previous/next pages
- typed collections with table, board, list, and calendar views and starter kits
- operator owner setup, closed-by-default registration, optional oauth, and revocable sessions
- role-based access, personal access tokens, audit logs, and public api v1
- generated api reference exports and configurable modules
- self-hosting with postgresql, prisma migrations, standalone docker, and vercel support
