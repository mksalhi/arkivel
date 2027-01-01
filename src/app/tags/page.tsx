import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import prisma from "@/lib/prisma";
import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import { plural } from "@/lib/utils";
import { TRAIL_ROOTS } from "@/lib/trail";

export default async function TagsPage() {
  const [tags, admin] = await Promise.all([
    prisma.tag.findMany({
      include: { _count: { select: { articles: { where: { article: PUBLISHED_ARTICLE_FILTER } } } } },
      orderBy: { name: "asc" },
    }),
    isAdmin(),
  ]);

  const maxCount = Math.max(...tags.map((t) => t._count.articles), 1);

  function sizeClass(count: number) {
    const ratio = count / maxCount;
    if (ratio > 0.6) return "tag-cloud-item-lg";
    if (ratio > 0.3) return "tag-cloud-item-md";
    return "tag-cloud-item-sm";
  }

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "tags" }]}>
      <PageHeader
        title="tags"
        description={plural(tags.length, "tag", "tags")}
        actions={admin && <LinkButton href="/admin/tags" variant="primary">Manage tags</LinkButton>}
      />

      {tags.length === 0 ? (
        <EmptyState
          title="no tags yet"
          description="tags are created when you add them to a page."
        />
      ) : (
        <div className="tag-cloud">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/tags/${tag.slug}`}
              className={`tag-cloud-item ${sizeClass(tag._count.articles)}`}
              style={tag.color ? { borderColor: tag.color } : undefined}
            >
              {tag.name}
              <span className="text-[10px] text-muted ml-1">({tag._count.articles})</span>
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
