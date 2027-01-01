import type { ModuleDefinition } from "../types";

const graph: ModuleDefinition = {
  id: "graph",
  name: "graph",
  description: "explore links around one page or across the whole wiki.",
  routes: ["/graph", "/api/graph"],
  nav: [{ label: "graph", href: "/graph", icon: "graph", section: "library", order: 30 }],
  commands: [{ label: "graph", href: "/graph", keywords: ["map", "links", "network"] }],
  docs: {
    help: "open the [graph](/graph) to follow wiki-link relationships.",
    features: [
      "graph — open the Graph tab for nearby links or browse the full [article graph](/graph).",
    ],
  },
};

export default graph;
