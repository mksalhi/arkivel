import Form from "next/form";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import DiscoverPage from "@/components/media/pages/DiscoverPage";
import { Button, EmptyState, Input, Page, PageHeader, PagePreview, PageShelf } from "@/components/ui";
import { searchArticles } from "@/lib/article-search";
import { TRAIL_ROOTS } from "@/lib/trail";
import { plural } from "@/lib/utils";
import { preset } from "@/presets";

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  if (preset.shell === "media") return <DiscoverPage />;

  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const results = await searchArticles(query);

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "search" }]} width="narrow">
      <PageHeader title="search" />
      <Form action="/search" role="search" className="ui-search-form">
        <label htmlFor="search-page-query" className="sr-only">search arkivel</label>
        <Search size={18} aria-hidden="true" />
        <Input
          key={query}
          id="search-page-query"
          type="search"
          name="q"
          defaultValue={query}
          placeholder="search pages…"
          autoFocus
        />
        <Button type="submit" variant="primary">search</Button>
      </Form>

      {query.length < 2 ? (
        <EmptyState icon={<Search />} title="Find a page" description="Enter at least two characters to search titles and text." />
      ) : results.length === 0 ? (
        <EmptyState role="status" icon={<SearchX />} title={`No pages found for “${query}”`} description="Try a shorter phrase or a different spelling." />
      ) : (
        <PageShelf
          title={<span role="status">{plural(results.length, "result", "results")}</span>}
          label={`search results for ${query}`}
        >
          {results.map(article => (
            <PagePreview key={article.id} page={{ ...article, excerpt: article.highlightedExcerpt }}>
              {article.tags.map(({ tag }) => <Link key={tag.id} href={`/tags/${tag.slug}`}>#{tag.name}</Link>)}
            </PagePreview>
          ))}
        </PageShelf>
      )}
    </Page>
  );
}
