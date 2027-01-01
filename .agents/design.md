# design

Build wiki and documentation pages with the [UI SDK](../docs/ui.md). Run `npm run dev` and preview the shared components at `/ui`.

## Shared behavior

- Use lowercase labels where they read naturally. Preserve the case of user content.
- Use the supplied Arkivel SVG mark and theme-aware SVG favicon.
- Keep the three-pane wiki layout with navigation, document and context. Stack content on small screens and keep panels accessible by keyboard.
- Pass a `trail` to `Page` for the sticky breadcrumb bar and the footer link to the parent. Pass `updatedAt`, `chromeActions` and `aside` when needed.
- Use the command palette (`⌘K` or `Ctrl+K`) for search, navigation and global actions.
- Prefer links and native controls. Preserve semantic headings, visible focus and reduced motion.
- Use neutral surfaces, thin borders and restrained radii. Reserve shadows for menus and dialogs. Keep overlay scrollbars out of the layout.
- Keep tables left-aligned with fixed columns, a pinned header and single-line rows. Use index rows for lists with actions that must stay visible on phones.

## Skins

Readers choose a skin in settings. The four skins share components, permissions and behavior.

- **Folio** uses warm surfaces, hairline dividers and a rust accent. The 15rem sidebar collapses to 4rem with `⌘B` or `Ctrl+B`. Keep navigation targets at least 2.25rem high on desktop and 2.75rem on touch screens.
- **Wiki** uses framed tables, portals and a traditional palette.
- **Editorial** uses warm paper and serif reading typography.
- **Compact** uses dense rows and a narrow sidebar.

In Folio, keep the reader and editor on the same 45rem measure. Open the outline first on pages with headings. The editor has a large editable title, a property list, a bare body, a slash menu and a selection toolbar. Wiki keeps its framed editor with a toolbar.

New controls should help someone write, find, read, revise, organize or export pages, sign in or run the instance.
