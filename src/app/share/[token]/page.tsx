import { notFound } from "next/navigation";
import ArticleContent from "@/components/ArticleContent";
import ArticleReader from "@/components/ArticleReader";
import ArticleRightSidebar from "@/components/ArticleRightSidebar";
import { Chip, Notice } from "@/components/ui";
import { config } from "@/lib/config";
import prisma from "@/lib/prisma";
import { readingTime } from "@/lib/utils";
import { resolveWikiLinks } from "@/lib/wikilinks";
import { requireModule } from "@/modules/enabled";

export const dynamic = "force-dynamic";

export default async function SharePreviewPage({ params }: { params: Promise<{ token: string }> }) {
  await requireModule("share");
  const { token } = await params;
  const article = await prisma.article.findUnique({
    where: { shareToken: token },
    include: { category: true, tags: { include: { tag: true } } },
  });
  if (!article) notFound();
  const html = await resolveWikiLinks(article.content);

  return (
    <ArticleReader
      id="preview"
      title={article.title}
      updatedAt={article.updatedAt}
      duration={readingTime(html).text}
      trail={[{ label: config.name, href: "/" }, { label: article.title }]}
      actions={null}
      context={<ArticleRightSidebar />}
    >
      <Notice className="article-reader-notice">
        <strong>Shared preview{article.category && ` · ${article.category.name}`}</strong>
        <span>Anyone with this link can read this version.</span>
      </Notice>
      <ArticleContent className="article-reader-content" dir={article.dir === "rtl" ? "rtl" : "ltr"} html={html} />
      {article.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {article.tags.map(({ tag }) => <li key={tag.id}><Chip>{tag.name}</Chip></li>)}
        </ul>
      )}
    </ArticleReader>
  );
}
