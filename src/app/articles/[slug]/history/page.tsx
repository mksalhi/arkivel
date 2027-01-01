import { notFound } from "next/navigation";
import Link from "next/link";
import { GitCompareArrows, History } from "lucide-react";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { ArticleWorkflowShell } from "@/components/ArticleWorkflowShell";
import RestoreRevisionButton from "@/components/RestoreRevisionButton";
import { Button, DataTable, EmptyState } from "@/components/ui";
import { articleVisibilityFilter } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function HistoryPage({ params }: Props) {
  const { slug } = await params;

  const admin = await isAdmin();
  const article = await prisma.article.findUnique({
    where: { slug, ...articleVisibilityFilter(admin) },
    select: {
      id: true,
      updatedAt: true,
      revisions: {
        orderBy: { createdAt: "desc" },
        select: { id: true, editSummary: true, createdAt: true },
      },
    },
  });

  if (!article) notFound();

  const { revisions } = article;
  const formId = "compare-revisions";
  return (
    <ArticleWorkflowShell
      active="history"
      slug={slug}
      title="Revision history"
      actions={revisions.length > 0 && (
        <form id={formId} action={`/articles/${slug}/diff`} method="get">
          <Button type="submit" variant="primary"><GitCompareArrows size={17} aria-hidden />Compare<span className="sr-only"> selected revisions</span></Button>
        </form>
      )}
    >
      {revisions.length === 0 ? (
        <EmptyState icon={<History />} title="No previous revisions" description="Earlier versions will appear here after the first edit." />
      ) : (
        <DataTable aria-label="revision history" className="revision-history min-w-[40rem]">
          <thead>
            <tr>
              <th className="w-16">from</th>
              <th className="w-16">to</th>
              <th className="w-48">date</th>
              <th>summary</th>
              <th className="w-36"><span className="sr-only">actions</span></th>
            </tr>
          </thead>
          <tbody>
            {[{ id: "current", createdAt: null, editSummary: "Current version" }, ...revisions].map((rev, index) => {
              const date = rev.createdAt && formatDate(rev.createdAt);
              const label = date ? `revision of ${date}` : "current version";
              return (
                <tr key={rev.id} id={rev.id} className={date ? "scroll-mt-20" : "bg-accent-soft"}>
                  {["from", "to"].map((name) => (
                    <td key={name}>
                      <label className="revision-option flex min-h-8 items-center pointer-coarse:min-h-11">
                        <span className="sr-only">compare {name} {label}</span>
                        <input
                          type="radio"
                          form={formId}
                          name={name}
                          value={rev.id}
                          defaultChecked={index === (name === "from" ? 1 : 0)}
                          className="size-4 pointer-coarse:size-5"
                        />
                        <span aria-hidden className="hidden">{name}</span>
                      </label>
                    </td>
                  ))}
                  <td className="revision-date text-muted">
                    {rev.createdAt ? <time dateTime={rev.createdAt.toISOString()}>{date}</time> : <time dateTime={article.updatedAt.toISOString()}>{formatDate(article.updatedAt)}</time>}
                  </td>
                  <td className="revision-summary" title={rev.editSummary ?? undefined}>
                    {rev.editSummary || <span className="text-muted">No summary</span>}
                  </td>
                  <td className="revision-actions">
                    <div className="flex items-center gap-4">
                      <Link
                        href={date ? `/articles/${slug}/diff?from=${rev.id}&to=current` : `/articles/${slug}`}
                        aria-label={`view ${label}`}
                      >
                        View
                      </Link>
                      {date && admin && <RestoreRevisionButton articleId={article.id} revisionId={rev.id} />}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      )}
    </ArticleWorkflowShell>
  );
}

export const dynamic = "force-dynamic";
