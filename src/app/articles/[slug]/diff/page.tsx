import { diff, type DiffEntry } from "node:util";
import { ArrowRight, Files } from "lucide-react";
import { ArticleWorkflowShell } from "@/components/ArticleWorkflowShell";
import { EmptyState, LinkButton } from "@/components/ui";
import { notFound } from "next/navigation";
import { articleVisibilityFilter } from "@/lib/article-visibility";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate, stripHtml } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string | string[]; to?: string | string[]; mode?: string }>;
};

export default async function DiffPage({ params, searchParams }: Props) {
  const [{ slug }, { from, to, mode }, admin] = await Promise.all([params, searchParams, isAdmin()]);
  if (Array.isArray(from) || Array.isArray(to)) notFound();

  const article = await prisma.article.findUnique({
    where: { slug, ...articleVisibilityFilter(admin) },
    select: {
      content: true,
      revisions: {
        where: { id: { in: [from ?? "current", to ?? "current"] } },
        select: { id: true, content: true, createdAt: true },
      },
    },
  });
  if (!article) notFound();

  const version = (id?: string) => {
    if (!id || id === "current") return { text: article.content, label: "Current version" };
    const saved = article.revisions.find((revision) => revision.id === id);
    if (!saved) notFound();
    return { text: saved.content, label: formatDate(saved.createdAt, "short") };
  };

  const before = version(from);
  const after = version(to);
  const inline = mode === "inline";
  const changes = compare(before.text, after.text, inline);
  const path = `/articles/${encodeURIComponent(slug)}/diff`;
  return (
    <ArticleWorkflowShell
      active="diff"
      slug={slug}
      title="Compare revisions"
      description={<span className="flex flex-wrap items-center gap-2">{before.label}<ArrowRight size={16} aria-label="to" />{after.label}</span>}
      actions={changes.length > 0 && (
        <nav className="revision-modes" aria-label="Compare by">
          <LinkButton href={{ pathname: path, query: { from, to } }} scroll={false} aria-current={!inline && "page"}>Line</LinkButton>
          <LinkButton href={{ pathname: path, query: { from, to, mode: "inline" } }} scroll={false} aria-current={inline && "page"}>Inline</LinkButton>
        </nav>
      )}
    >
      {!changes.length ? (
        <EmptyState icon={<Files />} title="No text changes" description="Choose different versions in the revision history to compare." />
      ) : inline ? (
        <div className="revision-comparison revision-prose border border-border p-4 whitespace-pre-wrap">
          {changes.map(([op, text], index) => {
            if (op === -1) return <ins key={index} className="diff-inline-added">{text}</ins>;
            if (op === 1) return <del key={index} className="diff-inline-removed">{text}</del>;
            return text;
          })}
        </div>
      ) : (
        <div className="revision-comparison border border-border font-mono text-sm whitespace-pre-wrap">
          {changes.map(([op, text], index) => (
            <div className={`revision-line diff-${op === -1 ? "added" : op === 1 ? "removed" : "same"}`} key={index}>
              <span className="select-none">{op === -1 ? "+" : op === 1 ? "−" : " "}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      )}
    </ArticleWorkflowShell>
  );
}

function plainText(html: string) {
  return html.split(/<\/?(?:p|div|br|h[1-6]|li|ul|ol|blockquote|hr)\b[^>]*>/i).map(stripHtml).filter(Boolean).join("\n");
}

function compare(before: string, after: string, inline: boolean) {
  const a = plainText(before);
  const b = plainText(after);
  if (a === b) return [];
  if (!inline) return diff(a.split("\n"), b.split("\n"));

  const words: DiffEntry[] = [];
  for (const [op, text] of diff(a.split(/(\s+)/), b.split(/(\s+)/))) {
    const previous = words.at(-1);
    if (previous?.[0] === op) previous[1] += text;
    else words.push([op, text]);
  }
  return words;
}
