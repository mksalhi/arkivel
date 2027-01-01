import { notFound } from "next/navigation";
import { Chip, EmptyState, IndexList, IndexRow, Page, PageHeader, PagePreview, PageShelf, Section } from "@/components/ui";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate, plural } from "@/lib/utils";

export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      username: true,
      displayName: true,
      role: true,
      createdAt: true,
      articles: {
        where: PUBLISHED_ARTICLE_FILTER,
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          slug: true, title: true, excerpt: true, updatedAt: true,
          category: { select: { name: true, slug: true } },
        },
      },
      revisions: {
        where: { article: PUBLISHED_ARTICLE_FILTER },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true, createdAt: true, editSummary: true,
          article: { select: { title: true, slug: true } },
        },
      },
    },
  });
  if (!user) notFound();

  const { articles, revisions } = user;
  const displayName = user.displayName || user.username;

  return (
    <Page trail={[TRAIL_ROOTS.people, { label: displayName }]}>
      <PageHeader
        className="member-heading"
        title={displayName}
        description={<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {displayName !== user.username && <span>@{user.username}</span>}
          <Chip>{user.role}</Chip>
          <span>Joined {formatDate(user.createdAt, "short")}</span>
        </div>}
      />
      {articles.length > 0 && (
        <PageShelf title={plural(articles.length, "recent page", "recent pages")} label="pages created">
          {articles.map(article => <PagePreview key={article.slug} page={article} />)}
        </PageShelf>
      )}
      {revisions.length > 0 && (
        <Section title={plural(revisions.length, "recent edit", "recent edits")}>
          <IndexList aria-label="recent edits">
            {revisions.map(rev => (
              <IndexRow
                key={rev.id}
                href={`/articles/${encodeURIComponent(rev.article.slug)}`}
                title={rev.article.title}
                detail={rev.editSummary}
                meta={<time dateTime={rev.createdAt.toISOString()}>{formatDate(rev.createdAt, "short")}</time>}
              />
            ))}
          </IndexList>
        </Section>
      )}
      {!articles.length && !revisions.length && (
        <EmptyState title="no contributions yet" description="Published pages and edits by this member will appear here." />
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
