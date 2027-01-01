# core, modules and presets

The **core** is what every instance has. Pages, links, spaces, tags, search, history, users, sessions, permissions, audit, admin, settings and the command palette work across deployments.

A **module** adds behavior. A **preset** selects the starting interface and module defaults, then offers to create collections. A tracker usually needs a [collection template](../src/modules/collections/templates.ts) and a [preset entry](../src/presets/index.ts). New integrations can need a module. Only a different interface needs a new shell.

## choosing a preset

See the [six presets](../README.md#choose-a-preset). Set `ARKIVEL_PRESET` at build time and runtime. The default is `wiki`. An unknown value stops startup. A change requires a rebuild and never alters existing data or the saved module selection.

For example, start with a wiki and go to **Admin → Setup** (`/admin/setup`). Expand **Media library**. On a stock wiki the preview adds the media module, a watchlist and linked episodes. Add **Course workspace** to create courses and coursework. Both additions keep the wiki home page and article search. To make the library the home page, build and run with `ARKIVEL_PRESET=media`.

## modules

The [registry](../src/modules/registry.ts) resolves the enabled modules in display order. The first available selection wins.

1. A saved selection in the `modules` system setting, including an empty list.
2. A nonblank `ARKIVEL_MODULES` comma list such as `graph,collections,api`.
3. The selected preset's defaults.

The docs shell always needs `collections`. Media always needs `collections` and `media`. Setup locks those rows and keeps the requested list separate. A wiki has no required modules. **Reset to defaults** removes the saved selection. Disabling modules leaves their data in place. A failed database read surfaces an error.

For disabled modules, `requireModule` renders the Next.js not-found page and `moduleDisabledResponse` returns HTTP 404 for API requests. Streamed pages can carry HTTP 200 even when the not-found page renders. The root layout passes the same enabled list to the client provider. Navigation, commands and feature descriptions come from [module definitions](../src/modules/types.ts). The registry's route prefixes label the API inventory. Keep guards in the actual routes because, for example, `/import` in the media shell imports titles while a wiki imports articles.

## setup

**Finish setup** creates the missing collections for the selected preset. **Add from another preset** reuses its collection definitions without switching the interface or copying its full defaults. Both actions show any needed module additions before saving. Adding a module saves the requested list plus the addition, so future environment changes take effect only after reset.

[Preview](../src/presets/preview.ts) checks collection slugs, field types, select options and relation targets. Compatible collections keep their items, custom properties, article links and views. An incompatible collection blocks setup until an admin resolves the conflict. Setup never renames a collection or creates a suffixed copy. Examples are optional and only go into newly created collections.

The [admin route](../src/app/api/admin/setup/route.ts) requires an administrator for every method on `/api/admin/setup`.

| Method | Request and result |
| --- | --- |
| `GET` | Returns `preset`, `modules` and one entry per preset in `previews`. |
| `POST` | Send `{ "preview": …, "samples": false }` with an exact preview from GET. Returns added module IDs, created slugs and an item count. |
| `PUT` | Send `{ "enabled": ["graph", "collections"] }` to replace the requested list. Returns the resolved module state. |
| `DELETE` | Clears the override and returns the resolved module state. |

[Setup](../src/presets/setup.ts) recomputes the preview in a serializable transaction. A stale preview, incompatible slug or concurrent change returns 409. Refresh and review the new preview. A failed write rolls back the collections, views, examples and settings together. A successful change records one audit event after commit. Repeating a completed setup with a fresh preview adds nothing.

## collections

The collections module owns `Collection`, `CollectionItem` and `CollectionView` in the [Prisma schema](../prisma/schema.prisma). Items can link to real articles.

Property types (`src/modules/collections/properties.ts`): `title` (exactly one, maps to `item.title`), `text`, `number`, `select` (options with a tone), `multi_select`, `date`, `checkbox`, `url`, `person` (user id), `page` (article id), `relation` (item ids in another collection), `created_time`, `updated_time`. Every write validates `properties` against the collection's schema; unknown keys are dropped, wrong types rejected. Dates must be real calendar dates, and relation writes validate that the target collection exists and selected items belong to it. Item patches lock the row before reading and merging properties so concurrent edits preserve unrelated fields.

View config: `{ filters: Filter[], sorts: Sort[], groupBy?: propertyId, visible: propertyId[] }`. Table is the first view kind; board (grouped by a select), list, and calendar (by a date) follow.

`/collections` lists the collections. Open `/collections/[slug]` for the default view, `/collections/[slug]/[view]` for a saved view or `/collections/[slug]/items/[id]` for the linked article or property form. The API follows the same paths under `/api/collections/`.

Find collections in the palette or search. Folio lists them in Browse or Chapters and adds a Collections tab on desktop. The other skins list them in the sidebar under their space or in the collections section.

The table view uses the shared `DataTable` with 44px edit targets, compact property columns, a pinned header, and a pinned title column on desktop. It scrolls horizontally on narrow screens. Folio and Wiki use the same structure and editing behavior with their own surface tokens.

In Folio, switch between a grid and a list on the collections index. The toolbar opens filters, properties and new items in a sheet. On phones, dates with items have a dot. Tap a date to see its items or add one if you have permission.

Collection choice fields use a shared searchable label picker: option colors stay consistent in cells, forms, filters, and property settings. Arrow keys and Enter select an option; Escape dismisses the picker and returns focus. Multiple selections remain open while saving, and page/relation searches distinguish loading, empty results, and retryable errors. Text and number cells save on blur or Enter; Escape cancels their draft. Dates retain the native date input.

## course workspace and course-sync import

The `courses` and `coursework` templates use the existing three collection tables. Applying `course-workspace` creates empty `courses` and `coursework` collections and binds `coursework.course` to the real courses collection id. Standalone coursework uses a text course field. Setup flags it as incompatible with the linked version and leaves it intact.

| Collection | Properties |
| --- | --- |
| courses | course title, code, term, source website, stable source id, personal notes |
| coursework | title, status, due date, priority, course, kind, personal notes |
| coursework deadline metadata | exact deadline (`due_at`), timezone, availability (`available_at`), late deadline (`late_until`), confirmed reservation (`reservation_at`) |
| coursework source metadata | source id, source list, URL, source status, capture timestamp, source notes, numeric score, completion evidence |

Dates in `due` remain calendar dates. Optional exact times are normalized ISO timestamps with an explicit offset; the optional IANA timezone records the intended local timezone. Availability, full-credit due dates, late windows, and confirmed reservations remain separate. Scores are stored as supplied numbers and never imply completion or a reservation. Course hubs and coursework can each link to an article through the existing `articleId` field.

Use **Import course sync** on a coursework collection, choose the scraper's canonical `google-tasks-input.json`, review the preview, and apply it. This reads an existing metadata file; it does not log into course platforms or fetch assessment content. The endpoint is `POST /api/collections/:id/import-course-sync`, where `:id` can be a collection id or slug:

```json
{
  "dryRun": true,
  "source": {
    "task_list": "Example term",
    "generated_at": "2026-09-07T12:00:00Z",
    "tasks": [
      {
        "id": "canvas:assignment:example",
        "title": "[CS 101] Read the syllabus",
        "due": "2026-09-08",
        "status": "needsAction",
        "source_url": "https://example.edu/courses/101"
      }
    ]
  }
}
```

The import requires collection-editor access and the collections module. `dryRun` defaults to `true`; set it to `false` to apply. The response reports `created`, `updated`, `unchanged`, `skipped`, `coursesCreated`, a preview of up to 100 rows, and warnings. Counts include the full batch, limited to 2,000 tasks and approximately 2 MB of JSON. The complete source is validated before writes, and apply runs in one database transaction. Preview and apply each recompute against current state.

Task `id` and `title` are required; source status accepts only `needsAction` or `completed`, and an omitted status means unknown. `due` and `source_url` are optional, so undated administrative actions work. `notes` goes into `source_notes`, preserving personal `notes`. Optional fields are `course`, `kind` (`assignment`, `exam`, `reading`, or `action`), `score`, `due_at`, `timezone`, `available_at`, `late_until`, and `reservation_at`. When `course` is omitted, an explicit `[COURSE CODE] ` title prefix supplies it. Unknown fields are ignored.

Import identity is scoped to the destination collection, `task_list`, and task `id`; retain these values across refreshes. Course identity is scoped to the courses collection, source list, and course label. Import creates missing course rows when the course property is a relation. Changing source list or course label creates a separate identity, so use consistent term and course names.

Repeated input is a no-op. A record with an older `generated_at` than its stored capture time is skipped. An omitted item is never deleted or archived, and omitted fields preserve the last verified value. Explicit source completion can close work once; subsequent snapshots preserve personal completion, progress, and manual reopening. Unknown/open source status never removes existing completion proof. Imported titles and supplied source metadata may update. Collection and item locks serialize concurrent imports with ordinary property patches.

## rules

- never `prisma db push` against an existing database; every schema change is a migration rehearsed on a branch database first.
- compose modules in routes, presets or shell code. Modules never import other modules.
- no new table without first asking whether a collection template covers the need.

## media library

`ARKIVEL_PRESET=media` uses the dedicated library, discovery, title, mood and import pages. Finish setup to link `episodes.show` to the watchlist. Choose examples to start with ten titles. Unedited examples carry `sample: true` so **Remove sample titles** can remove just those rows.

The [media module](../src/modules/media/) provides catalogue metadata and mood choices. [Library code](../src/media/) composes the media and collections modules for [media routes](../src/app/api/media/). The shell lives in [media components](../src/components/media/) and `src/styles/media-site.css`. Reads follow the instance access policy. Writes require a collection editor. The health endpoint reports `can_edit`.

Backup restore uses a single collection transaction, preserves the original added time and exact watched timestamps, and imports saved descriptive metadata without requiring TMDB. Existing titles keep their fields. Restore adds missing episode marks and leaves collection schemas untouched. Watched timestamps fall back to the edited date if a collection editor changes the day. Very large backups still perform individual inserts and may reach the transaction timeout; failure rolls the entire restore back.

## documentation preset

`ARKIVEL_PRESET=docs` composes published articles with the documentation collection template. It adds version and section navigation without new tables. See [documentation preset](documentation-mode.md).
