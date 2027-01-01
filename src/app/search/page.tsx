import Form from "next/form";
import Link from "next/link";
import { FileText, Search } from "lucide-react";
import DiscoverPage from "@/components/media/pages/DiscoverPage";
import { Button, EmptyState, IndexList, IndexRow, Input, Page, PageHeader, Section } from "@/components/ui";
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
        <EmptyState title="enter at least two characters to search." />
      ) : results.length === 0 ? (
        <EmptyState role="status" title={`no pages found for “${query}”`} description="try a shorter phrase or a different spelling." />
      ) : (
        <Section title={<span role="status">{plural(results.length, "result", "results")}</span>}>
          <IndexList ordered aria-label={`search results for ${query}`}>
            {results.map(({ id, slug, title, highlightedExcerpt, category, tags }) => (
              <IndexRow
                key={id}
                href={`/articles/${slug}`}
                title={title}
                icon={<FileText size={17} />}
                detail={highlightedExcerpt}
                meta={<>
                  {category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
                  {tags.map(({ tag }) => <Link key={tag.id} href={`/tags/${tag.slug}`}>#{tag.name}</Link>)}
                </>}
              />
            ))}
          </IndexList>
        </Section>
      )}
    </Page>
  );
}
