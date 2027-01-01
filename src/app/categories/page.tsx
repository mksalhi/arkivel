import SpaceDirectory, { type SpaceNode } from "@/components/SpaceDirectory";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import prisma from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { plural } from "@/lib/utils";

export default async function CategoriesPage() {
  const [spaces, admin] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true, name: true, slug: true, description: true, parentId: true, coverImage: true,
        _count: { select: { articles: { where: PUBLISHED_ARTICLE_FILTER } } },
      },
    }),
    isAdmin(),
  ]);
  const byParent = Map.groupBy(spaces, space => space.parentId);
  function children(id: string | null): SpaceNode[] {
    return (byParent.get(id) ?? []).map(space => ({ ...space, children: children(space.id) }));
  }
  const articleCount = spaces.reduce((sum, space) => sum + space._count.articles, 0);

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "spaces" }]}>
      <PageHeader
        title="spaces"
        description={`${plural(spaces.length, "space", "spaces")} · ${plural(articleCount, "page", "pages")}`}
        actions={
          <>
            <LinkButton href="/articles">all pages</LinkButton>
            <LinkButton href="/tags">tags</LinkButton>
            {admin && <LinkButton href="/admin/categories" variant="primary">manage spaces</LinkButton>}
          </>
        }
      />

      {spaces.length === 0 ? (
        <EmptyState
          title="no spaces yet"
          description="spaces group related pages together."
        />
      ) : (
        <SpaceDirectory spaces={children(null)} />
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
