# Arkivel UI SDK

Run `npm run dev` and open [the component library](http://localhost:3000/ui) with the wiki or docs preset. Switch skins, open a sheet, try an empty title and filter the table. The examples use the same components as the app. Only the development server shows the gallery.

Import from [`@/components/ui`](../src/components/ui/index.tsx). The SDK lives in this repository. A module decides which records and actions a reader can see. The skin controls how those elements look.

## Build a page

```tsx
import { IndexList, IndexRow, Page, PageHeader, Section } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default function ReadingList() {
  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "reading list" }]}>
      <PageHeader title="reading list" />
      <Section title="up next">
        <IndexList ordered>
          <IndexRow title="Field notes" href="/articles/field-notes" detail="Chapter 2" />
        </IndexList>
      </Section>
    </Page>
  );
}
```

`Page` uses the last trail item as the current location. Folio keeps the parent link above the page. The sidebar skins also repeat it in the footer. Use `chromeActions` for persistent actions and `PageHeader.actions` for actions that scroll with the heading. Pass a contextual panel as `aside` to keep the footer under the document. The [reader](../src/components/ArticleReader.tsx) places the same page context in a panel or an on-demand sheet.

![Folio reader with a Learning cover, page actions and the Zettelkasten Method article](folio-reader.jpg)

## Choose a component

| Need | Components | Example |
| --- | --- | --- |
| Group content | `Page`, `PageHeader`, `Section`, `SectionPanel` | [help](../src/app/help/page.tsx) |
| Browse articles | `PageShelf`, `PagePreview` | [library](../src/components/Library.tsx) |
| List other records with links or actions | `IndexList`, `IndexRow` | [sessions](../src/app/settings/sessions/page.tsx) |
| Submit, navigate or open a menu | `Button`, `LinkButton`, `IconButton`, `Dropdown`, `DropdownItem`, `DropdownLink` | [account menu](../src/components/layout/UserMenu.tsx) |
| Collect input | `Field`, `Input`, `Textarea`, `Select`, `ToggleSwitch`, `FilterGroup` | [live controls](../src/app/ui/Examples.tsx) |
| Choose a reader skin | `SkinPicker`, `SkinChoices` | [appearance settings](../src/app/settings/page.tsx) |
| Display a space | `BookCover` | [space directory](../src/components/SpaceDirectory.tsx) |
| Open a dialog or mobile sheet | `Sheet` | [navigation](../src/components/layout/Navigation.tsx) |
| Show progress or explain a result | `LoadingState`, `EmptyState`, `Notice`, `Chip` | [settings](../src/app/settings/tokens/page.tsx) |
| Compare values | `DataTable`, `StatGrid`, `StatCard` | [wiki health](../src/app/health/page.tsx) |
| Browse previews | `CardGrid`, `Card`, `CardLink` | [assets](../src/app/assets/AssetLibrary.tsx) |
| Write reference material | `FeatureItem`, `InlineCode`, `CodeBlock` | [features](../src/app/features/page.tsx) |

Pass the visible heading and an accessible list label to `PageShelf`. Give each `PagePreview` the article's title, slug, excerpt and update date. The preview can show a space, a pin and a page number. Pass tag or status links as children. The [space route](../src/app/categories/[slug]/page.tsx) supplies the reading order.

Use `href` for the row title and put independent links or buttons in `meta`. Folio extends the title link across the row and keeps secondary actions separately reachable by keyboard. Use `type="submit"` for save buttons. Buttons default to `type="button"`. Pair `Field.htmlFor` with a control ID. For a field named `title`, set `aria-describedby="title-error"` while the error is visible. Give each icon button a spoken `label`.

Use the space slug for `BookCover` so the same illustration follows a space from the shelf to the reader. A custom cover image takes precedence. Put the name and published count on the enclosing link for screen readers.

Mount `Sheet` when open. Pass its visible `title`, an accessible `label` and a `close` callback. Escape and the backdrop dismiss it. Keyboard focus stays inside until close, then returns to the trigger.

## Reader skins

The navigation picker and command palette (⌘K or Ctrl+K) change the skin for this browser. Choose a preview in Settings and save to set your account default. The site default follows `NEXT_PUBLIC_ARKIVEL_SKIN`. Media has its own design.

- Folio puts navigation at the top on desktop. At 900px and below, Library or Guide, Spaces, Search and Browse or Chapters become bottom tabs. Browse includes collections and permitted module links. Chapters adds the version selector and document tree.
- On the wiki home page, Folio shows up to six spaces with published pages. Open a cover to see its subspaces and numbered contents. **Start reading** opens the first published page in the space’s order, with pinned pages first.
- Switch between grid and list views in the library, a space, All pages, a tag or search results. Space and tag links on a preview are independent of the article link. In All pages, **Filters** opens a sheet. Applying a filter updates the URL, so a filtered list can be bookmarked.
- Wiki, Editorial and Compact keep the sidebar. All four skins share the editor, page history and outline. When enabled, the graph shows up to six nearby pages with numbered links.

## Reading and writing in Folio

Choose **Contents** for headings, backlinks and the graph. **Focus** hides the navigation and page actions. Use the exit button or Escape to return. Outside text fields, ⌘B or Ctrl+B opens Browse or Chapters.

The reader and editor share a 43rem text column. Use **Page details** to change the space, tags and other metadata. Type `/` at the start of a line for blocks, select text to format it or press ⌘B or Ctrl+B for bold. Save with ⌘S or Ctrl+S. Switching skins preserves unsaved text and undo history.

Keep reusable controls in [primitives.css](../src/styles/primitives.css) and shared colors in [tokens.css](../src/styles/tokens.css). Folio has separate styles for [navigation](../src/styles/folio/navigation.css), the [library](../src/styles/folio/library.css) and the [reader and editor](../src/styles/folio/document.css). Its [base styles](../src/styles/folio/index.css) apply to the wiki and docs shells. Check narrow layouts, keyboard focus and both themes.
