import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { ArticleWorkflowShell } from "@/components/ArticleWorkflowShell";
import RestoreRevisionButton from "@/components/RestoreRevisionButton";
import { Button, DataTable, EmptyState } from "@/components/ui";
import { canViewArticle } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function HistoryPage({ params }: Props) {
  const { slug } = await params;

  const [article, admin] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: {
        revisions: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            editSummary: true,
            createdAt: true,
          },
        },
      },
    }),
    isAdmin(),
  ]);

  if (!article || !canViewArticle(article, admin)) notFound();

  const { revisions } = article;
  const formId = "compare-revisions";
  return (
    <ArticleWorkflowShell
      active="history"
      showEditTab
      slug={slug}
      title={<>revision history of &ldquo;{article.title}&rdquo;</>}
      actions={revisions.length > 0 && (
        <form id={formId} action={`/articles/${slug}/diff`} method="get">
          <Button type="submit" variant="primary">compare selected revisions</Button>
        </form>
      )}
    >
      {revisions.length === 0 ? (
        <EmptyState description="no previous revisions. this article has not been edited since creation." />
      ) : (
        <DataTable aria-label="revision history" className="min-w-[40rem]">
          <thead>
            <tr>
              <th className="w-16">old</th>
              <th className="w-16">new</th>
              <th className="w-48">date</th>
              <th>summary</th>
              <th className="w-36"><span className="sr-only">actions</span></th>
            </tr>
          </thead>
          <tbody>
            {[{ id: "current", createdAt: null, editSummary: "latest" }, ...revisions].map((rev, index) => {
              const date = rev.createdAt && formatDate(rev.createdAt);
              const label = date ? `revision of ${date}` : "current version";
              return (
                <tr key={rev.id} id={rev.id} className={date ? "scroll-mt-20" : "bg-accent-soft"}>
                  {["from", "to"].map((name) => (
                    <td key={name}>
                      <label className="flex min-h-8 items-center pointer-coarse:min-h-11">
                        <span className="sr-only">compare {name} {label}</span>
                        <input
                          type="radio"
                          form={formId}
                          name={name}
                          value={rev.id}
                          defaultChecked={index === (name === "from" ? 1 : 0)}
                          className="size-4 pointer-coarse:size-5"
                        />
                      </label>
                    </td>
                  ))}
                  <td className="text-muted">
                    {rev.createdAt ? <time dateTime={rev.createdAt.toISOString()}>{date}</time> : label}
                  </td>
                  <td title={rev.editSummary ?? undefined}>
                    {rev.editSummary || <span className="text-muted">no summary</span>}
                  </td>
                  <td>
                    <div className="flex items-center gap-4">
                      <Link
                        href={date ? `/articles/${slug}/diff?from=${rev.id}&to=current` : `/articles/${slug}`}
                        aria-label={`view ${label}`}
                      >
                        view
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
