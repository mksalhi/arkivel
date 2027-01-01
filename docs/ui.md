# Arkivel UI SDK

Run `npm run dev` and open [the component library](http://localhost:3000/ui) with the wiki or docs preset. Try an empty title, switch the preview state, then filter the table. The examples use the same components as the app. Only the development server shows the gallery.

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

`Page` uses the last trail item as the current location and links back to its parent in the footer. Use `chromeActions` for persistent actions and `PageHeader.actions` for actions that scroll with the heading. Pass a contextual panel as `aside` to keep the footer under the document. The [reader](../src/app/articles/%5Bslug%5D/page.tsx) shows this arrangement.

![Folio reader with workspace navigation, a centered article and its outline](folio-reader.jpg)

## Choose a component

| Need | Components | Example |
| --- | --- | --- |
| Group content | `Page`, `PageHeader`, `Section`, `SectionPanel` | [help](../src/app/help/page.tsx) |
| List records with links or actions | `IndexList`, `IndexRow` | [home](../src/components/WikiHome.tsx) |
| Submit, navigate or open a menu | `Button`, `LinkButton`, `IconButton`, `Dropdown`, `DropdownItem`, `DropdownLink` | [account menu](../src/components/layout/UserMenu.tsx) |
| Collect input | `Field`, `Input`, `Textarea`, `Select`, `ToggleSwitch`, `FilterGroup` | [live controls](../src/app/ui/Examples.tsx) |
| Show progress or explain a result | `LoadingState`, `EmptyState`, `Notice`, `Chip` | [settings](../src/app/settings/tokens/page.tsx) |
| Compare values | `DataTable`, `StatGrid`, `StatCard` | [wiki health](../src/app/health/page.tsx) |
| Browse previews | `CardGrid`, `Card`, `CardLink` | [assets](../src/app/assets/AssetLibrary.tsx) |
| Write reference material | `FeatureItem`, `InlineCode`, `CodeBlock` | [features](../src/app/features/page.tsx) |

Use `href` for the row title and put independent links or buttons in `meta`. Use `type="submit"` for save buttons. Buttons default to `type="button"`. Pair `Field.htmlFor` with a control ID. For a field named `title`, set `aria-describedby="title-error"` while the error is visible. Give each icon button a spoken `label`.

## Check the skin

Folio uses a warm surface, a narrow accent for the active location and a 45rem reading column. The editor uses the same measure. Press ⌘K or Ctrl+K to change skins and ⌘B or Ctrl+B to collapse the desktop sidebar. Inside the editor, the second shortcut applies bold.

Keep shared layout rules in [primitives.css](../src/styles/primitives.css) and colors in [tokens.css](../src/styles/tokens.css). The [Folio styles](../src/styles/folio.css) apply to wiki and docs. Media owns its presentation. Check the narrow layout, keyboard focus and both themes before adding a component to a new surface.
