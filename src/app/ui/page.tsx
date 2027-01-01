import { notFound } from "next/navigation";
import { BookOpen, Folder } from "lucide-react";
import {
  CardGrid, CardLink, Chip, CodeBlock, Disclosure, IndexList, IndexRow, InlineCode,
  Page, PageHeader, PageShelf, Section,
} from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import Examples, { CoverExample, SkinExample, TableExample } from "./Examples";

const colors = [
  "surface", "surface-hover", "border", "muted", "foreground", "accent",
  "success", "warning", "danger",
];

export default function ComponentLibrary() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "components" }]}>
      <PageHeader
        title="component library"
        description={<>Import the UI from <InlineCode>@/components/ui</InlineCode>. Choose a skin to try these components in it.</>}
      />
      <Section title="reader skins"><SkinExample /></Section>
      <CoverExample />
      <Section title="color roles">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-3">
          {colors.map((role) => (
            <li key={role} className="text-xs text-muted">
              <div className="mb-2 h-12 rounded-md border border-border" style={{ background: `var(--color-${role})` }} />
              {role}
            </li>
          ))}
        </ul>
      </Section>
      <Examples />
      <Disclosure title="Reader shortcuts" icon={<BookOpen />}>
        <p>Press <InlineCode>⌘K</InlineCode> or <InlineCode>Ctrl+K</InlineCode> to search. In Folio, press Escape to leave Focus.</p>
      </Disclosure>
      <PageShelf title="Page previews" label="Library pages">
        <IndexRow title="Writing and editing" href="/help" detail="Open a blank page, link related notes and recover an older draft." />
        <IndexRow title="Library tools" href="/features" detail="Explore the capabilities available in this workspace." />
      </PageShelf>
      <CodeBlock>{`<PageShelf title="Contents" label="pages">
  {pages.map((page, index) => <PagePreview key={page.slug} page={page} number={index + 1} />)}
</PageShelf>`}</CodeBlock>
      <Section title="page index">
        <IndexList>
          <IndexRow title="all pages" detail="find a page by space or tag" icon={<BookOpen size={17} />} href="/articles" />
          <IndexRow title="spaces" icon={<Folder size={17} />} href="/categories" meta={<Chip>library</Chip>} />
        </IndexList>
        <CodeBlock>{`<IndexList>
  <IndexRow title="spaces" href="/categories" meta={<Chip>library</Chip>} />
</IndexList>`}</CodeBlock>
      </Section>
      <TableExample />
      <Section title="reference cards">
        <CardGrid>
          <CardLink href="/help" title="help" description="writing, editing and navigation" />
          <CardLink href="/features" title="features" description="tools available in this workspace" />
        </CardGrid>
      </Section>
    </Page>
  );
}
