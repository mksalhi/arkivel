import prisma from "@/lib/prisma";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";

export async function pages() {
  const articles = await prisma.article.findMany({
    where: PUBLISHED_ARTICLE_FILTER,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, title: true, slug: true, excerpt: true, content: true, updatedAt: true,
      category: { select: { name: true, slug: true } },
      tags: { select: { tag: { select: { name: true } } } },
    },
  });
  return articles.map(({ content, tags, ...page }) => ({
    ...page, text: content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    labels: tags.map(({ tag }) => tag.name),
  }));
}
