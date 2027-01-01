"use client";

import Link from "next/link";
import { PanelRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import LocalGraph from "@/components/LocalGraph";
import { useSkin } from "@/components/SkinContext";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { useScrollLock } from "@/lib/useScrollLock";
import { useModuleEnabled } from "@/modules/client";

type BacklinkItem = { id: string; title: string; slug: string };
type HeadingItem = { id: string; text: string; level: number };
type Panel = "graph" | "outline";

export default function ArticleRightSidebar({
  slug,
  backlinks,
}: {
  slug: string;
  backlinks: BacklinkItem[];
}) {
  const graphEnabled = useModuleEnabled("graph");
  const skin = useSkin();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [headings, setHeadings] = useState<HeadingItem[] | null>(null);
  const preferGraph = skin !== "folio" || headings?.length === 0;
  const showGraph = graphEnabled && (panel ? panel === "graph" : preferGraph);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  useScrollLock(mobileOpen);
  useFocusTrap(asideRef, mobileOpen);

  useEffect(() => {
    const article = document.querySelector(".article-reader");
    if (!article) return;

    const updateHeadings = () => {
      const next = Array.from(article.querySelectorAll(".article-reader-content :is(h1, h2, h3, h4)"))
        .map((element) => ({
          id: element.id,
          text: element.textContent?.trim() || "",
          level: Number.parseInt(element.tagName.slice(1), 10),
        }))
        .filter((heading) => heading.id && heading.text);
      setHeadings(next);
    };

    updateHeadings();
    const observer = new MutationObserver(updateHeadings);
    observer.observe(article, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [slug]);

  useEffect(() => {
    if (!headings?.length || showGraph) return;
    const elements = headings.map(({ id }) => document.getElementById(id));
    const observer = new IntersectionObserver(() => {
      const current = elements.findLast((element) => element && element.getBoundingClientRect().top <= 80);
      setActiveId(current?.id ?? headings[0].id);
    }, { rootMargin: "-80px 0px 0px" });
    elements.forEach((element) => {
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [headings, showGraph]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 75rem)");
    const close = () => setMobileOpen(false);
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <button
        type="button"
        className="article-context-toggle"
        onClick={() => setMobileOpen(true)}
        aria-label="Open page context"
        aria-expanded={mobileOpen}
        aria-controls="article-context"
      >
        <PanelRight size={18} aria-hidden="true" />
      </button>

      {mobileOpen && (
        <div
          className="article-context-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        ref={asideRef}
        id="article-context"
        className={`wiki-right-sidebar${mobileOpen ? " wiki-right-sidebar-open" : ""}`}
        aria-label="Page context"
        // As a mobile drawer this covers the page, so it becomes a modal dialog.
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
      >
        <button
          type="button"
          className="article-context-close"
          aria-label="Close page context"
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div
          className="article-context-tabs"
          role="tablist"
          aria-label="Page context views"
          onKeyDown={(event) => {
            if (!graphEnabled || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const graph = event.key === "Home" || (event.key !== "End" && !showGraph);
            const next = graph ? "graph" : "outline";
            setPanel(next);
            document.getElementById(`article-context-${next}-tab`)?.focus();
          }}
        >
          {graphEnabled && (
            <button
              type="button"
              id="article-context-graph-tab"
              role="tab"
              aria-selected={showGraph}
              tabIndex={showGraph ? 0 : -1}
              aria-controls="article-context-graph"
              className={showGraph ? "article-context-tab-active" : undefined}
              onClick={() => setPanel("graph")}
            >
              graph
            </button>
          )}
          <button
            type="button"
            id="article-context-outline-tab"
            role="tab"
            aria-selected={!showGraph}
            tabIndex={showGraph ? -1 : 0}
            aria-controls="article-context-outline"
            className={!showGraph ? "article-context-tab-active" : undefined}
            onClick={() => setPanel("outline")}
          >
            outline
          </button>
        </div>

        {graphEnabled && (
          <div
            id="article-context-graph"
            hidden={!showGraph}
            tabIndex={0}
            role="tabpanel"
            aria-labelledby="article-context-graph-tab"
            className="article-context-panel article-context-graph"
          >
            {showGraph && <LocalGraph slug={slug} />}
          </div>
        )}
        <div
          id="article-context-outline"
          hidden={showGraph}
          tabIndex={0}
          role="tabpanel"
          aria-labelledby="article-context-outline-tab"
          className="article-context-panel article-context-outline"
        >
          <nav aria-label="Page outline">
            {headings?.length === 0 ? (
              <p className="article-context-empty">no headings found.</p>
            ) : (
              <ol>
                {headings?.map((heading) => (
                  <li key={heading.id} style={{ paddingInlineStart: `${Math.max(0, heading.level - 2) * 0.9}rem` }}>
                    <a
                      href={`#${heading.id}`}
                      dir="auto"
                      aria-current={activeId === heading.id ? "location" : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </nav>

          {headings && backlinks.length > 0 && (
            <section className="article-context-backlinks" aria-labelledby="article-backlinks-heading">
              <h2 id="article-backlinks-heading">linked from</h2>
              <ul>
                {backlinks.map((backlink) => (
                  <li key={backlink.id}>
                    <Link href={`/articles/${backlink.slug}`} dir="auto" onClick={() => setMobileOpen(false)}>
                      {backlink.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </aside>
    </>
  );
}
