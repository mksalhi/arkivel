"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { List, Network, SlidersHorizontal } from "lucide-react";
import {
  Button, EmptyState, Field, IconButton, IndexList, IndexRow, LoadingState,
  Page, PageHeader, Select, Sheet,
} from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { plural } from "@/lib/utils";

const ArticleGraph = dynamic(() => import("@/components/graph/ArticleGraph"), {
  ssr: false,
  loading: () => <LoadingState label="Drawing connections…" />,
});

type Graph = {
  nodes: { id: string; title: string; slug: string; category: string | null; categorySlug: string | null }[];
  edges: { source: string; target: string; type: string; relation?: string }[];
};

export default function GraphExplorer() {
  return (
    <Suspense fallback={<LoadingState />}>
      <GraphPageContent />
    </Suspense>
  );
}

function GraphPageContent() {
  const router = useRouter();
  const center = useSearchParams().get("center") ?? "";
  const [graph, setGraph] = useState<Graph | null>();
  const [space, setSpace] = useState("");
  const [depth, setDepth] = useState(2);
  const [clusters, setClusters] = useState(false);
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    const query = center ? `?center=${encodeURIComponent(center)}&depth=${depth}` : "";
    fetch(`/api/graph${query}`, { signal: request.signal })
      .then(async response => response.ok ? response.json() : null)
      .then(data => { if (!request.signal.aborted) setGraph(data); })
      .catch(() => { if (!request.signal.aborted) setGraph(null); });
    return () => request.abort();
  }, [center, depth]);

  const spaces = new Set(graph?.nodes.flatMap(node => node.category ? [node.category] : []));
  const selected = spaces.has(space) ? space : "";
  const { nodes, edges } = useMemo(() => {
    const nodes = graph?.nodes.filter(node => !selected || node.category === selected) ?? [];
    const ids = new Set(nodes.map(node => node.id));
    return { nodes, edges: graph?.edges.filter(edge => ids.has(edge.source) && ids.has(edge.target)) ?? [] };
  }, [graph, selected]);
  const openPage = useCallback((slug: string) => router.push(`/articles/${encodeURIComponent(slug)}`), [router]);
  const description = `${plural(nodes.length, "page", "pages")} · ${plural(edges.length, "link", "links")}`;

  return (
    <Page className="graph-explorer" trail={[TRAIL_ROOTS.library, { label: "Graph" }]} footer={false}>
      <PageHeader
        title="Graph"
        description={graph && <span role="status">{selected && `${selected} · `}{description}</span>}
        actions={graph && <>
          <div className="library-switch" role="group" aria-label="Graph view">
            <IconButton label="Connections" aria-pressed={!list} onClick={() => setList(false)}><Network aria-hidden /></IconButton>
            <IconButton label="List view" aria-pressed={list} onClick={() => setList(true)}><List aria-hidden /></IconButton>
          </div>
          <Button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
            <SlidersHorizontal size={17} aria-hidden />Filters
          </Button>
        </>}
      />
      {open && (
        <Sheet title="Graph filters" label="Graph filters" close={() => setOpen(false)}>
          <div className="grid gap-5">
            <Field htmlFor="graph-space" label="Space">
              <Select id="graph-space" value={selected} onChange={event => setSpace(event.target.value)}>
                <option value="">All spaces</option>
                {[...spaces].sort().map(name => <option key={name}>{name}</option>)}
              </Select>
            </Field>
            {center && <>
              <Field htmlFor="graph-depth" label={`Depth · ${plural(depth, "link", "links")} from ${graph?.nodes.find(node => node.slug === center)?.title ?? center}`}>
                <input type="range" id="graph-depth" min={1} max={5} value={depth} onChange={event => setDepth(event.target.valueAsNumber)} />
              </Field>
              <Button onClick={() => router.replace("/graph")}>Clear center</Button>
            </>}
            <label className="flex min-h-11 items-center gap-3">
              <input className="size-5" type="checkbox" checked={clusters} onChange={event => setClusters(event.target.checked)} />
              Show clusters
            </label>
            <Button variant="primary" onClick={() => setOpen(false)}>Done</Button>
          </div>
        </Sheet>
      )}
      {graph === undefined ? <LoadingState label="Loading connections…" /> : graph === null ? (
        <EmptyState title="Couldn’t load the graph" actions={<Button onClick={() => window.location.reload()}>Try again</Button>} />
      ) : nodes.length === 0 ? (
        <EmptyState icon={<Network />} title="No pages to show" description="Published pages and their links appear here." />
      ) : list ? (
        <IndexList aria-label="Pages in graph">
          {nodes.map(node => (
            <IndexRow key={node.id} href={`/articles/${encodeURIComponent(node.slug)}`} title={node.title} detail={node.category} />
          ))}
        </IndexList>
      ) : (
        <div className="graph-canvas">
          <ArticleGraph nodes={nodes} edges={edges} onNodeClick={openPage} centerSlug={center} clusterMode={clusters} />
        </div>
      )}
    </Page>
  );
}
