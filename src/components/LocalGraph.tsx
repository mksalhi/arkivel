"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IndexList, IndexRow } from "@/components/ui";

type GraphNode = { id: string; title: string; slug: string };
type GraphEdge = { source: string; target: string };
type GraphData = { nodes: GraphNode[]; edges: GraphEdge[] };

export default function LocalGraph({ slug }: { slug: string }) {
  const [result, setResult] = useState<{ slug: string; data: GraphData | null } | null>(null);
  const loading = result?.slug !== slug;
  const data = result?.slug === slug ? result.data : null;

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/graph?center=${encodeURIComponent(slug)}&depth=2`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((nextData) => {
        setResult({ slug, data: nextData });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResult({ slug, data: null });
      });

    return () => controller.abort();
  }, [slug]);

  if (loading) return <p className="article-context-empty">loading graph…</p>;
  if (!data) return <p className="article-context-empty">could not load the graph.</p>;
  const center = data.nodes.find(node => node.slug === slug);
  if (!center || data.nodes.length < 2) return <p className="article-context-empty">no connections found.</p>;

  const neighbors = data.nodes.filter(node => node.id !== center.id).slice(0, 6);
  const positions = new Map([[center.id, { x: 0, y: 0 }]]);
  neighbors.forEach((node, index) => {
    const angle = 2 * Math.PI * index / neighbors.length - Math.PI / 2;
    positions.set(node.id, { x: 78 * Math.cos(angle), y: 78 * Math.sin(angle) });
  });

  return (
    <div className="article-local-graph">
      <svg viewBox="-100 -100 200 200" role="img" aria-label={`Links around ${center.title}`}>
        {data.edges.map(({ source, target }, index) => {
          const from = positions.get(source);
          const to = positions.get(target);
          return from && to && (
            <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--color-border)" strokeWidth="1.5" />
          );
        })}
        <circle r="24" fill="var(--color-accent)" />
        <text y="4" fill="var(--color-accent-foreground)">here</text>
        {neighbors.map((node, index) => {
          const point = positions.get(node.id);
          return point && (
            <g key={node.id} transform={`translate(${point.x},${point.y})`}>
              <title>{node.title}</title>
              <circle r="13" fill="var(--color-surface)" stroke="var(--color-border)" />
              <text y="4" fill="var(--color-heading)">{index + 1}</text>
            </g>
          );
        })}
      </svg>
      <IndexList ordered aria-label="connected pages">
        {neighbors.map((node, index) => (
          <IndexRow
            key={node.id}
            href={`/articles/${encodeURIComponent(node.slug)}`}
            title={node.title}
            icon={index + 1}
          />
        ))}
      </IndexList>
      <Link href={`/graph?center=${encodeURIComponent(slug)}`} className="article-local-graph-open">
        open full graph
      </Link>
    </div>
  );
}
