import Link from "next/link";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate } from "@/lib/utils";
import { Chip, EmptyState, IndexList, IndexRow, LinkButton, Page, PageHeader, Section } from "@/components/ui";

export default async function RecentChangesPage() {
  const revisions = await prisma.articleRevision.findMany({
    where: { article: PUBLISHED_ARTICLE_FILTER },
    take: 50,
    orderBy: { createdAt: "desc" },
    include: {
      article: {
        select: {
          title: true,
          slug: true,
          category: { select: { name: true, slug: true } },
        },
      },
    },
  });

  const recentArticles = await prisma.article.findMany({
    where: PUBLISHED_ARTICLE_FILTER,
    take: 50,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      createdAt: true,
      category: { select: { name: true, slug: true } },
    },
  });

  type ChangeEntry = {
    id: string;
    date: Date;
    type: "edit" | "create";
    articleTitle: string;
    articleSlug: string;
    summary: string | null;
    category: { name: string; slug: string } | null;
  };

  const entries: ChangeEntry[] = [
    ...revisions.map((r) => ({
      id: `rev-${r.id}`,
      date: r.createdAt,
      type: "edit" as const,
      articleTitle: r.article.title,
      articleSlug: r.article.slug,
      summary: r.editSummary,
      category: r.article.category,
    })),
    ...recentArticles.map((a) => ({
      id: `new-${a.id}`,
      date: a.createdAt,
      type: "create" as const,
      articleTitle: a.title,
      articleSlug: a.slug,
      summary: null,
      category: a.category,
    })),
  ];

  entries.sort((a, b) => b.date.getTime() - a.date.getTime());
  const timeline = entries.slice(0, 50);

  const grouped: Record<string, ChangeEntry[]> = {};
  for (const entry of timeline) {
    const dateKey = formatDate(entry.date);
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(entry);
  }

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "inbox" }]}>
      <PageHeader
        title="inbox"
        description="recent changes across the wiki"
        actions={<LinkButton href="/articles">all pages</LinkButton>}
      />
      {timeline.length === 0 ? (
        <EmptyState title="no recent changes" description="edits and newly created pages will appear here." />
      ) : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([date, changes]) => (
            <Section key={date} title={date}>
              <IndexList>
                {changes.map(({ id, articleSlug, articleTitle, category, summary, type }) => (
                  <IndexRow
                    key={id}
                    href={`/articles/${articleSlug}`}
                    title={articleTitle}
                    detail={summary}
                    meta={<>
                      {category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
                      <Chip tone={type === "create" ? "info" : "default"}>{type === "create" ? "new" : "edit"}</Chip>
                    </>}
                  />
                ))}
              </IndexList>
            </Section>
          ))}
        </div>
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
