"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, Pencil, TextSearch } from "lucide-react";
import { useAdmin } from "@/components/AdminContext";
import { useArticleTrail } from "@/components/ArticleTrailContext";
import { useFolio } from "@/components/SkinContext";
import { LinkButton, Page, PageHeader } from "@/components/ui";
import type { TrailItem } from "@/lib/trail";

type WorkflowProps = {
  actions?: ReactNode;
  active: "blame" | "diff" | "history";
  children: ReactNode;
  description?: ReactNode;
  slug: string;
  title: string;
};

export function ArticleWorkflowShell({ actions, active, children, description, slug, title }: WorkflowProps) {
  const { trail: historyTrail, article } = useArticleTrail("history");
  const folio = useFolio();
  const edit = useAdmin() && active === "history";
  const page = `/articles/${encodeURIComponent(slug)}`;
  const history = `${page}/history`;
  const heading = (
    <PageHeader
      actions={actions}
      description={description}
      title={<>{title}{article && <span className="revision-subject"> <span>of </span>{article.title}</span>}</>}
    />
  );
  const trail: TrailItem[] = active === "history" ? historyTrail : [
    ...historyTrail.slice(0, -1), { label: "history", href: history }, { label: active },
  ];

  if (folio) {
    return (
      <Page className="revision-reader">
        <nav className="reader-tools" aria-label="Article sections">
          <Link href={active === "history" ? page : history}>
            <ChevronLeft size={20} aria-hidden />
            <span>{active === "history" ? "Read page" : "History"}</span>
          </Link>
          {active !== "history" && <LinkButton href={page}>Read page</LinkButton>}
          {active === "history" && (
            <LinkButton className="revision-byline" aria-label="Attribution" title="Attribution" href={`${page}/blame`}>
              <TextSearch size={17} aria-hidden /><span>Attribution</span>
            </LinkButton>
          )}
          {edit && <LinkButton href={`${page}/edit`}><Pencil size={16} aria-hidden />Edit</LinkButton>}
        </nav>
        {heading}
        {children}
      </Page>
    );
  }

  return (
    <Page trail={trail} updatedAt={article?.updatedAt}>
      <nav className="article-tabbar" aria-label="Article sections">
        <Link href={page} className="article-tab">article</Link>
        {edit && <Link href={`${page}/edit`} className="article-tab">edit</Link>}
        {active !== "history" && <Link href={history} className="article-tab">history</Link>}
        <span aria-current="page" className="article-tab article-tab-active">{active}</span>
      </nav>
      {heading}
      {children}
    </Page>
  );
}
