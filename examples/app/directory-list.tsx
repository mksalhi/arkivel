"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FileText, Search } from "lucide-react";
import { EmptyState, IndexList, IndexRow, Input, Section } from "@/components/ui";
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
    <Section title={<span role="status">{plural(results.length, "page", "pages")}</span>}>
      {results.length ? <IndexList ordered>{results.map(({ title, slug, excerpt, category, labels }) => (
        <IndexRow key={slug} href={`/articles/${slug}`} title={title} detail={excerpt} icon={<FileText size={17} />}
          meta={<>{category && <Link href={`/categories/${category.slug}`}>{category.name}</Link>}
            {labels.filter(label => label.startsWith("v")).join(" ")}</>} />
      ))}</IndexList> : <EmptyState title="no matching pages" description="try a shorter phrase or a different spelling." />}
    </Section>
  </>;
}
