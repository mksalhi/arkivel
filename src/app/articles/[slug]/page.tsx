import { preset } from "@/presets";
import { History, Pencil } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import DocumentationPager from "@/components/documentation/DocumentationPager";
import ArticleContent from "@/components/ArticleContent";
import ArticlePasswordWrapper from "@/components/ArticlePasswordWrapper";
import ArticleRightSidebar from "@/components/ArticleRightSidebar";
import InfoboxDisplay from "@/components/InfoboxDisplay";
import ArticleReader from "@/components/ArticleReader";
import { LinkButton } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { canViewArticle } from "@/lib/article-visibility";
import { config } from "@/lib/config";
import prisma from "@/lib/prisma";
import { readingTime } from "@/lib/utils";
import { resolveQueryBlocks } from "@/lib/queryblocks";
import { TRAIL_ROOTS, type TrailItem } from "@/lib/trail";
import { categoryTrail } from "@/lib/trail-server";
import { getBacklinks, resolveTransclusions, resolveWikiLinks } from "@/lib/wikilinks";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [article, canViewDrafts] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      select: {
        title: true,
        excerpt: true,
        summaryShort: true,
        coverImage: true,
        slug: true,
        published: true,
        status: true,
      },
    }),
    isAdmin(),
  ]);

  if (!article || !canViewArticle(article, canViewDrafts)) return { title: "Not Found" };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";

  return {
    title: article.title,
    description: article.summaryShort || article.excerpt || undefined,
    alternates: { canonical: `${baseUrl}/articles/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt || `Read ${article.title} on ${config.name}`,
      type: "article",
      url: `${baseUrl}/articles/${article.slug}`,
      ...(article.coverImage ? { images: [{ url: article.coverImage }] } : {}),
    },
    twitter: {
      card: "summary",
      title: article.title,
      description: article.excerpt || undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const [article, adminFlag] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: {
        category: true,
        tags: { include: { tag: true } },
      },
    }),
    isAdmin(),
  ]);

  if (!article || !canViewArticle(article, adminFlag)) {
    const slugRedirect = await prisma.redirect.findUnique({ where: { fromSlug: slug } });
    if (slugRedirect) redirect(`/articles/${slugRedirect.toSlug}`);
    notFound();
  }
  if (article.redirectTo) redirect(`/articles/${article.redirectTo}`);

  const transcluded = await resolveTransclusions(article.content);
  const expandedContent = await resolveQueryBlocks(transcluded);

  const [resolvedContent, backlinks, allCategories, spaceTrail] = await Promise.all([
    resolveWikiLinks(expandedContent),
    getBacklinks(slug),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        children: {
          orderBy: { sortOrder: "asc" },
          include: { children: { orderBy: { sortOrder: "asc" } } },
        },
      },
    }),
    article.categoryId ? categoryTrail(article.categoryId) : null,
  ]);

  const trail: TrailItem[] = [
    ...(spaceTrail ?? [TRAIL_ROOTS.library, { label: "all pages", href: "/articles" }]),
    { label: article.title },
  ];
  const hasPageDetails = Boolean(
    adminFlag || article.coverImage || article.infobox || article.tags.length > 0,
  );

  return (
    <ArticleReader
      id={article.id}
      title={article.title}
      duration={!article.accessPassword || adminFlag ? readingTime(resolvedContent).text : undefined}
      space={article.category ? {
        name: article.category.name, slug: article.category.slug, coverImage: article.category.coverImage,
      } : undefined}
      trail={trail}
      updatedAt={article.updatedAt}
      actions={
        <>
          <LinkButton href={`/articles/${slug}/history`} aria-label="history">
            <History size={17} aria-hidden /> <span>History</span>
          </LinkButton>
          {adminFlag && (
            <LinkButton href={`/articles/${slug}/edit`} variant="primary">
              <Pencil size={16} aria-hidden /> Edit
            </LinkButton>
          )}
        </>
      }
      context={<ArticleRightSidebar slug={slug} backlinks={backlinks} />}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            datePublished: article.createdAt.toISOString(),
            dateModified: article.updatedAt.toISOString(),
            ...(article.excerpt ? { description: article.excerpt } : {}),
            ...(article.category ? { articleSection: article.category.name } : {}),
            ...(article.coverImage ? { image: article.coverImage } : {}),
          }),
        }}
      />

      {article.status !== "published" && (
        <div className="wiki-notice article-reader-notice">
          <strong>{article.status}</strong>
          <span>this page has not been published yet.</span>
        </div>
      )}

      {article.contentWarnings.length > 0 && (
        <div className="wiki-notice article-reader-notice">
          <strong>content note</strong>
          <span>{article.contentWarnings.join(", ")}</span>
        </div>
      )}

      <ArticlePasswordWrapper articleId={article.id} hasPassword={Boolean(article.accessPassword && !adminFlag)}>
        <ArticleContent
          className="article-reader-content"
          dir={article.dir === "rtl" ? "rtl" : "ltr"}
          html={resolvedContent}
        />

        {hasPageDetails && (
          <details className="article-reader-details">
            <summary>page details</summary>
            <InfoboxDisplay
              title={article.title}
              coverImage={article.coverImage}
              coverFocalX={article.coverFocalX}
              coverFocalY={article.coverFocalY}
              category={article.category}
              tags={article.tags.map(({ tag }) => tag)}
              infobox={article.infobox}
              allCategories={allCategories}
              createdAt={article.createdAt}
              updatedAt={article.updatedAt}
            />
          </details>
        )}
      </ArticlePasswordWrapper>

      {preset.shell === "docs" && <DocumentationPager slug={slug} />}
    </ArticleReader>
  );
}

export const dynamic = "force-dynamic";
