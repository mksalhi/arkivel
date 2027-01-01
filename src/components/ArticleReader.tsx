"use client";

import Link from "next/link";
import { ArrowUp, ChevronLeft, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useSkin } from "@/components/SkinContext";
import { BookCover, IconButton, Page } from "@/components/ui";
import { trailParent, type TrailItem } from "@/lib/trail";
import { formatDate } from "@/lib/utils";

type ReaderProps = {
  id: string;
  title: string;
  trail: TrailItem[];
  updatedAt: Date;
  duration?: string;
  space?: { name: string; slug: string; coverImage: string | null };
  actions: ReactNode;
  context: ReactNode;
  children: ReactNode;
};

export default function ArticleReader({ id, title, trail, updatedAt, duration, space, actions, context, children }: ReaderProps) {
  const folio = useSkin() === "folio";
  const parent = trailParent(trail);

  return (
    <Page
      id="top"
      className={folio ? "folio-reader" : "article-page"}
      width="full"
      trail={folio ? undefined : trail}
      updatedAt={updatedAt}
      chromeActions={actions}
      aside={!folio && context}
    >
      {folio && (
        <nav className="reader-tools" aria-label="Page actions">
          {parent?.href && <Link href={parent.href}><ChevronLeft size={20} aria-hidden /><span>{parent.label}</span></Link>}
          {context}
          {actions}
          <ReadingFocus />
        </nav>
      )}
      <article className={folio ? "folio-chapter" : "article-shell article-reader"} data-article-id={id}>
        <header className={folio ? "chapter-title" : "article-reader-header"}>
          {folio && space && (
            <Link href={`/categories/${space.slug}`} aria-label={`Open ${space.name}`}>
              <BookCover title={space.name} slug={space.slug} image={space.coverImage} />
            </Link>
          )}
          <div>
            <h1 dir="auto">{title}</h1>
            {folio && (
              <div className="chapter-date">
                <time dateTime={updatedAt.toISOString()}>Updated {formatDate(updatedAt)}</time>
                {duration && <span>{duration}</span>}
              </div>
            )}
          </div>
        </header>
        {children}
        {folio && <a className="chapter-top" href="#top" aria-label="Back to top" title="Back to top"><ArrowUp size={18} aria-hidden /></a>}
      </article>
    </Page>
  );
}

function ReadingFocus() {
  const [focus, setFocus] = useState(false);
  const Icon = focus ? Minimize2 : Maximize2;
  useEffect(() => {
    if (!focus) return;
    function exit(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) setFocus(false);
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [focus]);

  return (
    <IconButton
      className="reader-focus"
      label={focus ? "Exit focus" : "Focus on reading"}
      aria-pressed={focus}
      onClick={() => setFocus(!focus)}
    >
      <Icon size={17} aria-hidden />
    </IconButton>
  );
}
