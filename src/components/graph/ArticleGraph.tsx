"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { jacketFor } from "@/components/ui/BookCover";

type GraphNode = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  categorySlug: string | null;
  // d3 adds these
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
};

type GraphEdge = {
  source: string | GraphNode;
  target: string | GraphNode;
  type: string;
  relation?: string;
};

type Props = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeClick: (slug: string) => void;
  centerSlug?: string;
  clusterMode?: boolean;
};

// Label-propagation community detection
function detectClusters(nodes: GraphNode[], edges: GraphEdge[]): Map<string, number> {
  const labels = new Map<string, string>();
  nodes.forEach((n) => labels.set(n.id, n.id));

  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  edges.forEach((e) => {
    const s = typeof e.source === "string" ? e.source : e.source.id;
    const t = typeof e.target === "string" ? e.target : e.target.id;
    adj.get(s)?.push(t);
    adj.get(t)?.push(s);
  });

  for (let iter = 0; iter < 10; iter++) {
    const order = [...nodes].sort(() => 0.5 - Math.random());
    for (const node of order) {
      const neighbors = adj.get(node.id) ?? [];
      if (neighbors.length === 0) continue;
      const freq = new Map<string, number>();
      for (const nb of neighbors) {
        const lbl = labels.get(nb) ?? nb;
        freq.set(lbl, (freq.get(lbl) ?? 0) + 1);
      }
      let best = labels.get(node.id) ?? node.id;
      let bestCount = 0;
      freq.forEach((cnt, lbl) => { if (cnt > bestCount) { best = lbl; bestCount = cnt; } });
      labels.set(node.id, best);
    }
  }

  const labelToId = new Map<string, number>();
  let nextId = 0;
  const clusterMap = new Map<string, number>();
  labels.forEach((lbl, id) => {
    if (!labelToId.has(lbl)) labelToId.set(lbl, nextId++);
    clusterMap.set(id, labelToId.get(lbl)!);
  });
  return clusterMap;
}

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
] as const;

function pageColor(slug: string | null) {
  if (!slug) return "var(--color-muted)";
  const { paper, print, ink } = jacketFor(slug);
  return ink === "#ffffff" ? `light-dark(${paper}, ${print})` : `light-dark(${print}, ${paper})`;
}

export default function ArticleGraph({ nodes, edges, onNodeClick, centerSlug, clusterMode }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const canvas = svgRef.current;
    if (!canvas?.parentElement) return;
    const svg = d3.select(canvas);
    svg.selectAll("*").remove();

    if (nodes.length === 0) return;

    const container = canvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.attr("width", width).attr("height", height);

    const g = svg.append("g");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 8])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    const nodeData: GraphNode[] = nodes.map((n) => ({ ...n }));
    const edgeData: GraphEdge[] = edges.map((e) => ({ ...e }));

    const clusterMap = clusterMode ? detectClusters(nodeData, edgeData) : new Map<string, number>();

    // Hull group (drawn below nodes)
    const hullGroup = g.append("g").attr("class", "hulls");

    function updateHulls() {
      if (!clusterMode) return;
      const byCluster = new Map<number, [number, number][]>();
      nodeData.forEach((nd) => {
        const cid = clusterMap.get(nd.id) ?? 0;
        if (!byCluster.has(cid)) byCluster.set(cid, []);
        byCluster.get(cid)?.push([nd.x ?? 0, nd.y ?? 0]);
      });

      const hulls: { cid: number; hull: [number, number][] }[] = [];
      byCluster.forEach((pts, cid) => {
        if (pts.length < 3) {
          hulls.push({ cid, hull: pts });
          return;
        }
        const h = d3.polygonHull(pts);
        if (h) hulls.push({ cid, hull: h });
      });

      const sel = hullGroup.selectAll<SVGPathElement, { cid: number; hull: [number, number][] }>("path")
        .data(hulls, (d) => String(d.cid));

      sel.enter().append("path")
        .merge(sel)
        .attr("d", (d) => {
          if (d.hull.length < 3) return "";
          return `M${d.hull.map((p) => p.join(",")).join("L")}Z`;
        })
        .attr("fill", (d) => CHART_COLORS[d.cid % CHART_COLORS.length])
        .attr("fill-opacity", 0.08)
        .attr("stroke", (d) => CHART_COLORS[d.cid % CHART_COLORS.length])
        .attr("stroke-width", 1.5)
        .attr("stroke-opacity", 0.3);

      sel.exit().remove();
    }

    const compact = width < 600;
    const labeled = nodeData.length <= 50;
    const simulation = d3
      .forceSimulation<GraphNode>(nodeData)
      .force(
        "link",
        d3
          .forceLink<GraphNode, GraphEdge>(edgeData)
          .id((d) => d.id)
          .distance(80)
      )
      .force("charge", d3.forceManyBody().strength(compact ? -40 : -180))
      .force("x", d3.forceX(width / 2).strength(0.06 * height / width))
      .force("y", d3.forceY(height / 2).strength(0.06 * width / height))
      .force("collision", d3.forceCollide(labeled ? compact ? 39 : 78 : 20).iterations(2));

    const link = g
      .append("g")
      .selectAll<SVGLineElement, GraphEdge>("line")
      .data(edgeData)
      .enter()
      .append("line")
      .attr("stroke", (d) => d.type === "semantic" ? "var(--color-danger)" : "var(--color-muted)")
      .attr("stroke-width", (d) => d.type === "semantic" ? 1.5 : 1)
      .attr("stroke-opacity", 0.6)
      .attr("stroke-dasharray", (d) => d.type === "semantic" ? "4,2" : "none");

    // Draw nodes (purely visual — interaction lives on the larger hit circles)
    const node = g
      .append("g")
      .selectAll<SVGCircleElement, GraphNode>("circle")
      .data(nodeData)
      .enter()
      .append("circle")
      .attr("r", (d) => (d.slug === centerSlug ? 12 : 8))
      .attr("fill", (d) => clusterMode
        ? CHART_COLORS[(clusterMap.get(d.id) ?? 0) % CHART_COLORS.length]
        : pageColor(d.categorySlug)
      )
      .attr("stroke", (d) => (d.slug === centerSlug ? "var(--color-heading)" : "var(--color-surface)"))
      .attr("stroke-width", (d) => (d.slug === centerSlug ? 2 : 1))
      .attr("pointer-events", "none");

    const tooltip = d3
      .select(container)
      .append("div")
      .attr("class", "graph-tooltip");

    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    let tooltipNodeId: string | null = null;

    const showTooltip = (d: GraphNode) => {
      tooltip.style("display", "block").text("");
      tooltip.append("strong").text(d.title);
      if (d.category) tooltip.append("div").text(d.category);
    };
    const moveTooltip = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      tooltip
        .style("left", `${Math.max(8, Math.min(clientX - rect.left + 12, width - (tooltip.node()?.offsetWidth ?? 0) - 8))}px`)
        .style("top", `${Math.max(8, Math.min(clientY - rect.top - 10, height - (tooltip.node()?.offsetHeight ?? 0) - 8))}px`);
    };
    const hideTooltip = () => {
      tooltip.style("display", "none");
      tooltipNodeId = null;
    };

    // Invisible, larger hit targets on top of the r=6 dots so taps land.
    const hit = g
      .append("g")
      .selectAll<SVGCircleElement, GraphNode>("circle")
      .data(nodeData)
      .enter()
      .append("circle")
      .attr("r", (d) => (d.slug === centerSlug ? 18 : 16))
      .attr("fill", "transparent")
      .attr("pointer-events", "all")
      .attr("cursor", "pointer")
      .on("click", (event: MouseEvent, d) => {
        if (coarsePointer && tooltipNodeId !== d.id) {
          // First tap reveals the tooltip; a second tap follows the node.
          showTooltip(d);
          moveTooltip(event.clientX, event.clientY);
          tooltipNodeId = d.id;
          return;
        }
        hideTooltip();
        onNodeClick(d.slug);
      })
      .on("mouseenter", (_event, d) => {
        if (!coarsePointer) showTooltip(d);
      })
      .on("mousemove", (event: MouseEvent) => {
        if (!coarsePointer) moveTooltip(event.clientX, event.clientY);
      })
      .on("mouseleave", () => {
        if (!coarsePointer) hideTooltip();
      })
      .call(
        d3
          .drag<SVGCircleElement, GraphNode>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Tapping empty canvas, an edge, or a hull dismisses a tap-opened tooltip.
    svg.on("click", (event: MouseEvent) => {
      if (!(event.target instanceof SVGCircleElement)) hideTooltip();
    });

    const limit = compact ? 9 : 20;
    const labels = g.append("g")
      .selectAll<SVGTextElement, GraphNode>("text")
      .data(labeled ? nodeData : [])
      .join("text")
      .text(d => d.title.length > limit ? d.title.slice(0, limit - 1).trimEnd() + "…" : d.title)
      .attr("text-anchor", "middle")
      .attr("dy", 26)
      .attr("fill", "var(--color-foreground)")
      .attr("pointer-events", "none");

    function draw() {
      updateHulls();
      link
        .attr("x1", (d) => typeof d.source === "string" ? 0 : d.source.x ?? 0)
        .attr("y1", (d) => typeof d.source === "string" ? 0 : d.source.y ?? 0)
        .attr("x2", (d) => typeof d.target === "string" ? 0 : d.target.x ?? 0)
        .attr("y2", (d) => typeof d.target === "string" ? 0 : d.target.y ?? 0);

      node.attr("cx", (d) => d.x ?? 0).attr("cy", (d) => d.y ?? 0);
      hit.attr("cx", (d) => d.x ?? 0).attr("cy", (d) => d.y ?? 0);

      labels.attr("x", d => d.x ?? 0).attr("y", d => d.y ?? 0);
    }

    simulation.on("tick", draw);
    simulation.stop().tick(Math.max(1, Math.min(120, Math.floor(12000 / nodeData.length))));
    draw();
    const bounds = g.node()?.getBBox();
    if (bounds) {
      const w = Math.max(width, bounds.width + 48);
      const h = Math.max(height, bounds.height + 48);
      const x = bounds.x - (w - bounds.width) / 2;
      const y = bounds.y - (h - bounds.height) / 2;
      svg.attr("viewBox", `${x} ${y} ${w} ${h}`);
    }
    svg.call(zoom.transform, d3.zoomIdentity);

    return () => {
      svg.on(".zoom", null).on("click", null);
      tooltip.remove();
      simulation.stop();
    };
  }, [nodes, edges, onNodeClick, centerSlug, clusterMode]);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label="Connections between pages. Use List view to open a page by name."
      // touch-action none lets d3-zoom own pinch/pan gestures on touch screens
      style={{ width: "100%", height: "100%", background: "var(--color-surface)", touchAction: "none" }}
    />
  );
}
