import { articleVisibilityFilter } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { stripHtml } from "@/lib/utils";

export async function articleBlame(key: { slug: string } | { id: string }) {
  const article = await prisma.article.findUnique({
    where: { ...key, ...articleVisibilityFilter(await isAdmin()) },
    select: {
      content: true,
      updatedAt: true,
      revisions: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true, content: true, editSummary: true, createdAt: true,
          user: { select: { username: true, displayName: true } },
        },
        take: 200,
      },
    },
  });
  if (!article) return null;
  const revisions = article.revisions.map(row => ({ ...row, content: stripHtml(row.content).toLowerCase() }));
  return extractParagraphs(article.content).map(text => {
    const normalised = text.toLowerCase();
    const earliest = revisions.find(row => row.content.includes(normalised));
    return {
      text,
      revisionId: earliest?.id ?? "current",
      editedAt: (earliest?.createdAt ?? article.updatedAt).toISOString(),
      editor: earliest?.user?.displayName || earliest?.user?.username || null,
      editSummary: earliest?.editSummary ?? null,
    };
  });
}

function extractParagraphs(html: string): string[] {
  const matches = [...html.matchAll(/<(p|h[1-6]|li)[^>]*>([\s\S]*?)<\/\1>/gi)];
  return matches
    .map((m) => stripHtml(m[2]))
    .filter((t) => t.length > 20);
}
