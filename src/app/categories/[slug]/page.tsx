import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { categoryTrail } from "@/lib/trail-server";
import { plural } from "@/lib/utils";
import SpaceDirectory, { SpaceHeader } from "@/components/SpaceDirectory";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import { EmptyState, LinkButton, Page, PagePreview, PageShelf, Section } from "@/components/ui";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: {
            select: { articles: { where: PUBLISHED_ARTICLE_FILTER } },
          },
        },
      },
    },
  });

  if (!category) notFound();

  const [articles, trail, admin] = await Promise.all([
    prisma.article.findMany({
      where: { categoryId: category.id, ...PUBLISHED_ARTICLE_FILTER },
      orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
      select: { id: true, slug: true, title: true, excerpt: true, isPinned: true, updatedAt: true },
    }),
    categoryTrail(category.parentId),
    isAdmin(),
  ]);
  trail.push({ label: category.name });

  return (
    <Page trail={trail} className="space-volume">
      <SpaceHeader space={category} pages={articles.length} firstPage={articles[0]?.slug} />

      {category.children.length > 0 && (
        <Section title="subspaces">
          <SpaceDirectory spaces={category.children} />
        </Section>
      )}

      {articles.length === 0 ? (
        (!category.children.length || admin) && <EmptyState
          title="no pages yet"
          description="Published pages in this space will appear here."
          actions={admin && <LinkButton href="/articles/new" variant="primary">create one</LinkButton>}
        />
      ) : (
        <PageShelf title="Contents" label={plural(articles.length, "page", "pages")}>
          {articles.map((article, index) => (
            <PagePreview key={article.id} page={article} number={index + 1} />
          ))}
        </PageShelf>
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
