import { notFound } from "next/navigation";
import { TextSearch } from "lucide-react";
import { ArticleWorkflowShell } from "@/components/ArticleWorkflowShell";
import { EmptyState } from "@/components/ui";
import { articleBlame } from "@/lib/article-blame";
import { formatDate } from "@/lib/utils";

export default async function BlamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const paragraphs = await articleBlame({ slug });
  if (!paragraphs) notFound();

  return (
    <ArticleWorkflowShell
      active="blame"
      description="Each paragraph shows the first saved version that contains it."
      slug={slug}
      title="Paragraph attribution"
    >
      {!paragraphs.length ? (
        <EmptyState icon={<TextSearch />} title="No paragraphs yet" description="Save a page with a paragraph to see its history here." />
      ) : (
        <ol className="revision-paragraphs grid gap-4">
          {paragraphs.map((paragraph, index) => {
            const { revisionId, text, editor, editSummary, editedAt } = paragraph;
            return (
              <li key={index}>
                <header className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                  <strong className="text-heading">{editor ?? (revisionId === "current" ? "Current version" : "Unknown author")}</strong>
                  <time dateTime={editedAt}>{formatDate(editedAt, "short")}</time>
                  {revisionId !== "current" && (
                    <a href={`/articles/${encodeURIComponent(slug)}/history#${encodeURIComponent(revisionId)}`}>View revision</a>
                  )}
                  {editSummary && <span className="w-full">{editSummary}</span>}
                </header>
                <p className="revision-prose mt-3" dir="auto">{text}</p>
              </li>
            );
          })}
        </ol>
      )}
    </ArticleWorkflowShell>
  );
}
