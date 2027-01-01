import { BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { config } from "@/lib/config";
import { isAdmin } from "@/lib/auth";
import { BookCover, EmptyState, Page, LinkButton } from "@/components/ui";
import { getDocumentationIndex } from "@/documentation/queries";

export default async function DocumentationHome({ version }: { version?: string }) {
  const index = await getDocumentationIndex();
  const selected = version || index.versions[0];
  if (version && !index.versions.includes(version)) notFound();
  const pages = index.pages.filter(page => page.version === selected);
  const sections = [...new Set(pages.map(page => page.section))];
  const admin = await isAdmin();
  return <Page
    width="wide"
    trail={[{ label: "documentation", href: "/" }, ...(version ? [{ label: version }] : [])]}
    footer={<>
      <Link href="/search">Search the knowledge base</Link>
      {admin && <Link href="/collections/documentation">Manage the index</Link>}
    </>}
  >
    <div className="docs-home">
      <header className="docs-hero">
        {selected && <BookCover title={config.name} slug={selected} caption={selected} />}
        <div className="docs-eyebrow">{selected || "documentation"} <span aria-hidden="true">/</span> {pages.length} published pages</div>
        <h1>{config.name} <span>guide</span></h1>
        <p>{config.description}</p>
        {pages[0] && <LinkButton href={`/articles/${encodeURIComponent(pages[0].slug)}`} variant="primary"><BookOpen size={18} aria-hidden />Start reading</LinkButton>}
      </header>
      {pages.length === 0 ? <EmptyState
        icon={<BookOpen />}
        title="No documentation published yet"
        description={admin && "Create the documentation collection in Setup and link published pages. Set a version, section, reading order and matching topic key across versions."}
        actions={admin && <LinkButton href="/admin/setup" variant="primary">Set up documentation</LinkButton>}
      /> : <div className="docs-section-grid">{sections.map((section, i) => <section className="docs-section" key={section}>
        <div className="docs-section-number">{String(i + 1).padStart(2, "0")}</div>
        <h2>{section}</h2>
        {pages.filter(page => page.section === section).map(page => <Link className="docs-page-link" key={page.slug} href={`/articles/${encodeURIComponent(page.slug)}`}>
          <span><strong>{page.title}</strong>{page.excerpt && <span>{page.excerpt}</span>}</span><ChevronRight size={18} className="shrink-0" aria-hidden />
        </Link>)}
      </section>)}</div>}
    </div>
  </Page>;
}
