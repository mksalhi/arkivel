import Link from "next/link";
import { ArrowUpRight, FileText, Plus } from "lucide-react";
import { EmptyState, IndexList, IndexRow, LinkButton, Page, PageHeader, Section } from "@/components/ui";
import { PUBLISHED_ARTICLE_FILTER } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import { config } from "@/lib/config";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate, plural } from "@/lib/utils";

const shortDate = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });

export default async function WikiHome() {
  const [articles, total, admin] = await Promise.all([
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
    isAdmin(),
  ]);

  const create = admin && (
    <LinkButton href="/articles/new" variant="primary">
      <Plus size={16} aria-hidden="true" /> new page
    </LinkButton>
  );

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "home" }]}>
      <PageHeader title="home" description={config.welcomeText} actions={total > 0 && create} />
      {articles.length ? (
        <Section
          title="recently updated"
          aria-label="recently updated"
          actions={
            <Link href="/articles" className="ui-section-link">
              {plural(total, "page", "pages")} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <IndexList ordered>
            {articles.map(({ id, slug, title, excerpt, category, updatedAt }) => (
              <IndexRow
                key={id}
                href={`/articles/${slug}`}
                title={title}
                icon={<FileText size={17} />}
                detail={excerpt}
                meta={<>
                  {category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
                  <time dateTime={updatedAt.toISOString()} title={formatDate(updatedAt)}>{shortDate.format(updatedAt)}</time>
                </>}
              />
            ))}
          </IndexList>
        </Section>
      ) : (
        <EmptyState
          title="no published pages yet"
          description={admin ? "write the first page to start your library." : "published pages will appear here."}
          actions={create}
        />
      )}
    </Page>
  );
}
