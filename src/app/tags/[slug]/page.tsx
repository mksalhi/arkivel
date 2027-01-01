import { notFound } from "next/navigation";
import Link from "next/link";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate, plural } from "@/lib/utils";
import { EmptyState, IndexList, IndexRow, Page, PageHeader } from "@/components/ui";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function TagPage({ params }: Props) {
  const { slug } = await params;

  const tag = await prisma.tag.findUnique({
    where: { slug },
  });

  if (!tag) notFound();

  const articles = await prisma.article.findMany({
    where: {
      ...PUBLISHED_ARTICLE_FILTER,
      tags: { some: { tagId: tag.id } },
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, slug: true, title: true, excerpt: true, updatedAt: true,
      category: { select: { name: true, slug: true } },
    },
  });

  return (
    <Page trail={[TRAIL_ROOTS.library, TRAIL_ROOTS.tags, { label: tag.name }]}>
      <PageHeader
        className="tag-heading"
        kicker="tag"
        title={tag.name}
        description={
          <>
            {plural(articles.length, "page", "pages")} tagged with &ldquo;{tag.name}&rdquo;
          </>
        }
      />

      {articles.length === 0 ? (
        <EmptyState
          description={
            <>no pages have been tagged with &ldquo;{tag.name}&rdquo; yet.</>
          }
        />
      ) : (
        <IndexList>
          {articles.map(({ id, title, slug, category, excerpt, updatedAt }) => (
            <IndexRow
              key={id}
              title={title}
              href={`/articles/${slug}`}
              detail={excerpt}
              meta={<>
                {category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
                <time dateTime={updatedAt.toISOString()}>{formatDate(updatedAt, "short")}</time>
              </>}
            />
          ))}
        </IndexList>
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
