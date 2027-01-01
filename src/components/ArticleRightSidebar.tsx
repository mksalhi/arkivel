"use client";

import Link from "next/link";
import { ArrowUpLeft, List, PanelRight, Waypoints, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Sheet } from "@/components/ui";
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
  backlinks = [],
}: {
  slug?: string;
  backlinks?: BacklinkItem[];
}) {
  const graphEnabled = useModuleEnabled("graph") && Boolean(slug);
  const skin = useSkin();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [headings, setHeadings] = useState<HeadingItem[] | null>(null);
  const preferGraph = skin !== "folio" || headings?.length === 0;
  const showGraph = graphEnabled && (panel ? panel === "graph" : preferGraph);
  const tabs: Panel[] = !graphEnabled ? ["outline"] : skin === "folio" ? ["outline", "graph"] : ["graph", "outline"];
  const selected = showGraph ? "graph" : "outline";
  const [activeId, setActiveId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  const drawerOpen = open && skin !== "folio";
  useScrollLock(drawerOpen);
  useFocusTrap(asideRef, drawerOpen);

  useEffect(() => {
    const article = document.querySelector("[data-article-id]");
    if (!article) return;

    const updateHeadings = () => {
      const next = Array.from(article.querySelectorAll(".article-reader-content :is(h1, h2, h3, h4, h5, h6)"))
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
  }, [slug, skin]);

  useEffect(() => {
    if (!headings?.length || showGraph) return;
    const elements = headings.map(({ id }) => document.getElementById(id));
    const scroller = document.querySelector(".wiki-content-shell");
    if (!scroller) return;

    const offset = elements[0] ? parseFloat(getComputedStyle(elements[0]).scrollMarginTop) : 0;
    const update = () => {
      const edge = scroller.getBoundingClientRect().top + offset + 1;
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      // The last few headings may never reach the sticky bar.
      if (atEnd) {
        const target = elements.find(el => el?.matches(":target") && el.getBoundingClientRect().top >= edge - 2);
        if (target || scroller.scrollTop > 0) {
          setActiveId(target?.id ?? elements.at(-1)?.id ?? null);
          return;
        }
      }
      const current = elements.findLast(el => el && el.getBoundingClientRect().top <= edge);
      setActiveId(current?.id ?? elements[0]?.id ?? null);
    };
    const observer = new IntersectionObserver(update, { root: scroller, rootMargin: `-${offset}px 0px 0px`, threshold: [0, 1] });
    for (const el of elements) if (el) observer.observe(el);
    const footer = scroller.querySelector(".ui-page-footer, .chapter-top");
    if (footer) observer.observe(footer);
    window.addEventListener("hashchange", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", update);
    };
  }, [headings, showGraph]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 75rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const content = (
    <>
      <div
        className="article-context-tabs"
        role="tablist"
        aria-label="Page context views"
        onKeyDown={(event) => {
          if (!graphEnabled || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1] : showGraph ? "outline" : "graph";
          setPanel(next);
          document.getElementById(`article-context-${next}-tab`)?.focus();
        }}
      >
        {tabs.map(tab => {
          const Icon = tab === "graph" ? Waypoints : List;
          return (
            <button
              key={tab}
              type="button"
              id={`article-context-${tab}-tab`}
              role="tab"
              aria-selected={selected === tab}
              tabIndex={selected === tab ? 0 : -1}
              aria-controls={`article-context-${tab}`}
              className={selected === tab ? "article-context-tab-active" : undefined}
              onClick={() => setPanel(tab)}
            >
              {skin === "folio" && <Icon size={15} aria-hidden />}
              {tab}
            </button>
          );
        })}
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
          {showGraph && slug && <LocalGraph slug={slug} />}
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
                    onClick={() => setOpen(false)}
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
                  <Link href={`/articles/${backlink.slug}`} dir="auto" onClick={() => setOpen(false)}>
                    {skin === "folio" && <ArrowUpLeft size={15} aria-hidden />}
                    {backlink.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );

  if (skin === "folio") {
    return (
      <>
        <Button aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <List size={18} aria-hidden /> <span>Contents</span>
        </Button>
        {open && (
          <Sheet title="Page contents" label="page context" close={() => setOpen(false)}>
            {content}
          </Sheet>
        )}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className="article-context-toggle"
        onClick={() => setOpen(true)}
        aria-label="Open page context"
        aria-expanded={open}
        aria-controls="article-context"
      >
        <PanelRight size={18} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="article-context-backdrop"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        ref={asideRef}
        id="article-context"
        className={`wiki-right-sidebar${open ? " wiki-right-sidebar-open" : ""}`}
        aria-label="Page context"
        // As a mobile drawer this covers the page, so it becomes a modal dialog.
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
      >
        <button
          type="button"
          className="article-context-close"
          aria-label="Close page context"
          onClick={() => setOpen(false)}
        >
          <X size={18} aria-hidden="true" />
        </button>
        {content}
      </aside>
    </>
  );
}
