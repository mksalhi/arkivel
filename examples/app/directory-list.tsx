"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { EmptyState, Input, PagePreview, PageShelf } from "@/components/ui";
import { plural } from "@/lib/utils";
import type { pages as getPages } from "../pages-index";
import { matches } from "../search";

const subscribeToNothing = () => () => {};

export default function DirectoryList({ pages }: { pages: Awaited<ReturnType<typeof getPages>> }) {
  const params = useSearchParams();
  const query = useSyncExternalStore(subscribeToNothing, () => params.get("q") ?? "", () => "");
  const results = matches(pages, query);
  return <>
    <div role="search" className="ui-search-form">
      <Search size={18} aria-hidden="true" />
      <Input type="search" value={query} aria-label="search pages" placeholder="search pages…"
        onChange={event => {
          const q = event.target.value;
          window.history.replaceState(null, "", q ? "?" + new URLSearchParams({ q }) : window.location.pathname);
        }} />
    </div>
    {results.length ? (
      <PageShelf title={<span role="status">{plural(results.length, "page", "pages")}</span>} label="pages">
        {results.map(page => (
          <PagePreview key={page.slug} page={page}>
            {page.labels.filter(label => label.startsWith("v")).join(" ")}
          </PagePreview>
        ))}
      </PageShelf>
    ) : <EmptyState role="status" icon={<SearchX />} title="No matching pages" description="Try a shorter phrase or a different spelling." />}
  </>;
}
