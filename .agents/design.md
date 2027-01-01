# design

Build wiki and documentation pages with the [UI SDK](../docs/ui.md). Run `npm run dev` and preview the shared components at `/ui`.

## Shared behavior

- Use lowercase labels where they read naturally. Preserve the case of user content.
- Use the supplied Arkivel SVG mark and theme-aware SVG favicon.
- Let the skin arrange navigation, the document and its context. Keep the same links, permissions and keyboard access in every layout.
- Pass a `trail` to `Page` for breadcrumbs and the link to the parent. Pass `updatedAt`, `chromeActions` and `aside` when needed.
- Use the command palette (`⌘K` or `Ctrl+K`) for search, navigation and global actions.
- Prefer links and native controls. Preserve semantic headings, visible focus and reduced motion.
- Keep text and actions easy to distinguish. Use shadows sparingly on book covers, page previews and overlays. Keep overlay scrollbars out of the layout.
- Keep tables left-aligned with fixed columns, a pinned header and single-line rows. Use index rows for lists with actions that must stay visible on phones.

## Skins

The navigation picker and command palette switch skins in the current browser. Settings saves the account preference. The four skins share components, permissions and behavior.

- **Folio** has a top bar, illustrated spaces and one reading column. At 900px and below, put destinations in bottom tabs. Use `PageShelf` and `PagePreview` for article lists. Use the shared `Sheet` for Browse, Chapters, Contents, filters and focused edits. Use `useFolio()` for conditional layouts so shared Media routes keep their own controls. Keep controls easy to reach by touch.
- **Wiki** uses framed tables, portals and a traditional palette.
- **Editorial** uses warm paper and serif reading typography.
- **Compact** uses dense rows and a narrow sidebar.

Folio uses DM Sans for controls and headings, Source Serif 4 for prose and a 43rem reading measure. Keep the title and text aligned between reading and writing. Put status and Page details under the title. Keep Tiptap mounted across skin changes, including when switching to the framed editor with its toolbar. Wiki, Editorial and Compact keep the sidebar and article context panel.

New controls should help someone write, find, read, revise, organize or export pages, sign in or run the instance.
