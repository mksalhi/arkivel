import type { Prisma } from "@prisma/client";
import Form from "next/form";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { ARTICLE_STATUSES, isArticleStatus } from "@/lib/article-status";
import { articleVisibilityFilter } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import { TRAIL_ROOTS } from "@/lib/trail";
import { formatDate, plural } from "@/lib/utils";
import {
  Button,
  Field,
  IndexList, IndexRow,
  EmptyState,
  LinkButton,
  Page,
  PageHeader,
  Select,
} from "@/components/ui";

const PAGE_SIZE = 20;
type ArticlesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parsePage(value: string): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page, 10_000) : 1;
}

function articlesHref({
  category,
  page,
  status,
  tag,
}: {
  category?: string;
  page?: number;
  status?: string;
  tag?: string;
}): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (tag) params.set("tag", tag);
  if (status) params.set("status", status);
  if (page && page > 1) params.set("page", page.toString());

  const query = params.toString();
  return query ? `/articles?${query}` : "/articles";
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;
  const category = firstValue(params.category);
  const tag = firstValue(params.tag);
  const requestedStatus = firstValue(params.status);
  const page = parsePage(firstValue(params.page));
  const canViewDrafts = await isAdmin();
  const status = canViewDrafts && isArticleStatus(requestedStatus) ? requestedStatus : "";

  const where: Prisma.ArticleWhereInput = {
    ...articleVisibilityFilter(canViewDrafts),
    ...(category ? { category: { slug: category } } : {}),
    ...(tag ? { tags: { some: { tag: { slug: tag } } } } : {}),
    ...(status ? { status } : {}),
  };

  const [articles, total, categories, tags] = await Promise.all([
    prisma.article.findMany({
      where,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        status: true,
        updatedAt: true,
        category: { select: { id: true, name: true, slug: true } },
        tags: {
          select: {
            tag: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    }),
    prisma.article.count({ where }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const filterHref = (targetPage: number) =>
    articlesHref({ category, page: targetPage, status, tag });

  return (
    <Page trail={[TRAIL_ROOTS.library, { label: "all pages" }]}>
      <PageHeader
        title="all pages"
        description={`${plural(total, "page", "pages")}${
          category || tag || status ? " matching these filters" : " in the index"
        }.`}
        actions={canViewDrafts ? (
          <>
            <LinkButton href="/articles/new" variant="primary">
              new page
            </LinkButton>
            <LinkButton href="/recent-changes">recent changes</LinkButton>
          </>
        ) : undefined}
      />

      <Form key={filterHref(1)} action="/articles" className="ui-filter-form" role="search" aria-label="filter pages">
        <Field htmlFor="filter-space" label="space">
          <Select id="filter-space" defaultValue={category} name="category">
            <option value="">all spaces</option>
            {categories.map((space) => <option key={space.id} value={space.slug}>{space.name}</option>)}
          </Select>
        </Field>
        <Field htmlFor="filter-tag" label="tag">
          <Select id="filter-tag" defaultValue={tag} name="tag">
            <option value="">all tags</option>
            {tags.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </Select>
        </Field>
        {canViewDrafts && (
          <Field htmlFor="filter-status" label="status">
            <Select id="filter-status" defaultValue={status} name="status">
              <option value="">all statuses</option>
              {ARTICLE_STATUSES.map((value) => <option key={value}>{value}</option>)}
            </Select>
          </Field>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit">filter</Button>
          {(category || tag || status) && <Link href="/articles">clear</Link>}
        </div>
      </Form>

      {articles.length === 0 ? (
        <EmptyState
          title="no pages found"
          description={category || tag || status ? "clear the filters to see all pages." : "published pages will appear here."}
        />
      ) : (
        <IndexList ordered aria-label="pages">
          {articles.map((article) => (
            <IndexRow
              key={article.id}
              href={`/articles/${article.slug}`}
              title={article.title}
              detail={article.excerpt}
              meta={<>
                {article.category && (
                  <Link href={articlesHref({ category: article.category.slug })}>{article.category.name}</Link>
                )}
                {article.tags.map(({ tag }) => <Link key={tag.id} href={articlesHref({ tag: tag.slug })}>#{tag.name}</Link>)}
                {canViewDrafts && <Link href={articlesHref({ status: article.status })}>{article.status}</Link>}
                <time dateTime={article.updatedAt.toISOString()}>{formatDate(article.updatedAt)}</time>
              </>}
            />
          ))}
        </IndexList>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="page navigation"
          className="mt-4 flex items-center justify-between gap-3 text-[13px]"
        >
          <div>
            {page > 1 ? (
              <Link className="font-medium" href={filterHref(page - 1)} rel="prev">
                previous
              </Link>
            ) : null}
          </div>
          <span className="text-muted">
            page {page.toLocaleString()} of {totalPages.toLocaleString()}
          </span>
          <div>
            {page < totalPages ? (
              <Link className="font-medium" href={filterHref(page + 1)} rel="next">
                next
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </Page>
  );
}

export const dynamic = "force-dynamic";
