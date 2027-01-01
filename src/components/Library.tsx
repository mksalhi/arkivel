"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useSkin } from "@/components/SkinContext";
import { SpaceLink } from "@/components/SpaceDirectory";
import { EmptyState, LinkButton, Page, PageHeader, PagePreview, PageShelf, Section } from "@/components/ui";
import { config } from "@/lib/config";
import { TRAIL_ROOTS } from "@/lib/trail";
import { plural } from "@/lib/utils";

type Space = { slug: string; name: string };
type LibraryProps = {
  articles: { id: string; title: string; slug: string; category: Space | null; excerpt: string | null; updatedAt: Date }[];
  spaces: (Space & { coverImage: string | null; _count: { articles: number } })[];
  total: number;
  admin: boolean;
};

export default function Library({ articles, spaces, total, admin }: LibraryProps) {
  const folio = useSkin() === "folio";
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
        <PageShelf label="recently updated" title={folio ? "Recent pages" : "recently updated"} actions={<>
          <Link href="/articles" className={folio ? "library-all" : "ui-section-link"}>
            {folio ? "All pages" : plural(total, "page", "pages")} <ArrowRight size={16} aria-hidden />
          </Link>
          {folio && !spaces.length && create}
        </>}>
          {articles.map(article => <PagePreview key={article.id} page={article} />)}
        </PageShelf>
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
