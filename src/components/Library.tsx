"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, FileText, LayoutGrid, List, Plus } from "lucide-react";
import { useSkin } from "@/components/SkinContext";
import { SpaceLink } from "@/components/SpaceDirectory";
import { EmptyState, IconButton, IndexList, IndexRow, LinkButton, Page, PageHeader, Section, jacketFor } from "@/components/ui";
import { config } from "@/lib/config";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate, plural } from "@/lib/utils";

type Space = { slug: string; name: string };
type LibraryProps = {
  articles: { id: string; title: string; slug: string; category: Space | null; excerpt: string | null; updatedAt: Date }[];
  spaces: (Space & { coverImage: string | null; _count: { articles: number } })[];
  total: number;
  admin: boolean;
};

export default function Library({ articles, spaces, total, admin }: LibraryProps) {
  const folio = useSkin() === "folio";
  const [grid, setGrid] = useState(true);
  const create = admin && (
    <LinkButton href="/articles/new" variant="primary">
      <Plus size={17} aria-hidden /> New page
    </LinkButton>
  );

  return (
    <Page className={folio ? "folio-library" : undefined} trail={folio ? undefined : [TRAIL_ROOTS.library, { label: "home" }]}>
      {folio && !config.welcomeText && <h1 className="ui-sr-only">Library</h1>}
      {(!folio || config.welcomeText) && (
        <PageHeader title={folio ? "Library" : "home"} description={config.welcomeText || `Welcome to ${config.name}.`} actions={!folio && total > 0 && create} />
      )}
      {folio && spaces.length > 0 && (
        <Section title="Spaces" actions={<>
          <Link href="/categories" className="library-all">All spaces <ArrowRight size={16} aria-hidden /></Link>
          {create}
        </>}>
          <div className="library-shelf">
            {spaces.map(space => <SpaceLink key={space.slug} space={space} />)}
          </div>
        </Section>
      )}
      {articles.length ? (
        <Section title={folio ? "Recent pages" : "recently updated"} aria-label="recently updated" actions={<>
          {folio && <div role="group" className="library-switch" aria-label="Page layout">
            <IconButton label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}><LayoutGrid aria-hidden /></IconButton>
            <IconButton label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}><List aria-hidden /></IconButton>
          </div>}
          <Link href="/articles" className={folio ? "library-all" : "ui-section-link"}>
            {folio ? "All pages" : plural(total, "page", "pages")} <ArrowRight size={16} aria-hidden />
          </Link>
          {folio && !spaces.length && create}
        </>}>
          <IndexList ordered className={folio && grid ? "library-grid" : undefined}>
            {articles.map(({ id, slug, title, excerpt, category, updatedAt }) => (
              <IndexRow
                key={id}
                href={`/articles/${slug}`}
                title={title}
                icon={!folio && <FileText size={17} />}
                detail={excerpt}
                meta={<>
                  {category && <Link href={`/categories/${category.slug}`}>
                    {folio && <span className="library-dot" style={{ background: jacketFor(category.slug).paper }} />}
                    {category.name}
                  </Link>}
                  <time dateTime={updatedAt.toISOString()}>{formatDate(updatedAt, "short")}</time>
                </>}
              />
            ))}
          </IndexList>
        </Section>
      ) : (
        <EmptyState
          title="No published pages yet"
          description={admin ? "Write the first page to start your library." : "Published pages will appear here."}
          actions={create}
        />
      )}
    </Page>
  );
}
