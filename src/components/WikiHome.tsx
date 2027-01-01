import Library from "@/components/Library";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function WikiHome() {
  const [articles, total, spaces, admin] = await Promise.all([
    prisma.article.findMany({
      take: 24,
      where: PUBLISHED_ARTICLE_FILTER,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true, slug: true, title: true, excerpt: true, updatedAt: true,
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.article.count({ where: PUBLISHED_ARTICLE_FILTER }),
    prisma.category.findMany({
      where: { articles: { some: PUBLISHED_ARTICLE_FILTER } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: 6,
      select: {
        name: true, slug: true, coverImage: true,
        _count: { select: { articles: { where: PUBLISHED_ARTICLE_FILTER } } },
      },
    }),
    isAdmin(),
  ]);

  return <Library articles={articles} spaces={spaces} total={total} admin={admin} />;
}
