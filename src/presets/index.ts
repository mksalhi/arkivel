import type { ViewKind } from "@/modules/collections/properties";
import type { TemplateId } from "@/modules/collections/templates";
import type { ModuleId } from "@/modules/types";

export type PresetCollection = {
  template: TemplateId;
  views?: readonly { kind: Exclude<ViewKind, "table">; groupBy?: string }[];
  relation?: { property: string; target: TemplateId };
  samples?: boolean;
};

export type Preset = {
  id: (typeof catalog)[number]["id"];
  name: string;
  shell: "wiki" | "docs" | "media";
  modules: readonly ModuleId[];
  collections: readonly PresetCollection[];
};

export const WIKI_MODULES: readonly ModuleId[] = ["collections", "graph", "assets", "import", "export", "api", "feeds", "share"];
const board = { kind: "board", groupBy: "status" } as const;
const tasks = { template: "tasks", views: [board] } as const;

const catalog = [
  { id: "wiki", name: "wiki", shell: "wiki", modules: WIKI_MODULES, collections: [] },
  {
    id: "docs", name: "documentation", shell: "docs",
    modules: ["collections", "assets", "import", "export", "api"],
    collections: [{ template: "documentation" }],
  },
  {
    id: "media", name: "media library", shell: "media",
    modules: ["collections", "assets", "import", "export", "media"],
    collections: [
      { template: "watchlist", views: [board, { kind: "list" }], samples: true },
      { template: "episodes", relation: { property: "show", target: "watchlist" } },
    ],
  },
  {
    id: "notes-and-tasks", name: "notes and tasks", shell: "wiki",
    modules: ["collections", "graph"],
    collections: [{ ...tasks, samples: true }, { template: "reading_list", samples: true }],
  },
  {
    id: "course-workspace", name: "course workspace", shell: "wiki",
    modules: ["collections", "graph", "import", "export"],
    collections: [
      { template: "courses" },
      {
        template: "coursework", relation: { property: "course", target: "courses" },
        views: [board, { kind: "list" }, { kind: "calendar", groupBy: "due" }],
      },
    ],
  },
  { id: "team-knowledge-base", name: "team knowledge base", shell: "wiki", modules: WIKI_MODULES, collections: [tasks] },
] as const;

export const PRESETS: readonly Preset[] = catalog;

export function resolvePreset(value: string | undefined): Preset {
  const id = value?.trim() || "wiki";
  const preset = PRESETS.find((entry) => entry.id === id);
  if (!preset) throw new Error(`ARKIVEL_PRESET must be one of: ${PRESETS.map((entry) => entry.id).join(", ")}`);
  return preset;
}

export const preset = resolvePreset(process.env.ARKIVEL_PRESET);
