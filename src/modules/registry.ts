import type { Preset } from "@/presets";
import api from "./api/module";
import assets from "./assets/module";
import collections from "./collections/module";
import exportModule from "./export/module";
import feeds from "./feeds/module";
import graph from "./graph/module";
import importModule from "./import/module";
import media from "./media/module";
import share from "./share/module";
import type { ModuleDefinition, ModuleId } from "./types";

/** Every built module, in display order. */
export const MODULES: readonly ModuleDefinition[] = [collections, graph, assets, importModule, exportModule, api, feeds, share, media];

export const MODULE_IDS: readonly ModuleId[] = MODULES.map((module) => module.id);

export function isModuleId(value: unknown): value is ModuleId {
  return MODULE_IDS.some((id) => id === value);
}

export function moduleById(id: ModuleId): ModuleDefinition | undefined {
  return MODULES.find((module) => module.id === id);
}

/** Known ids from any list-like input, deduplicated and in registry order; unknown ids are ignored. */
export function normalizeModuleIds(values: readonly unknown[]): ModuleId[] {
  const known = new Set(values.filter(isModuleId));
  return MODULE_IDS.filter((id) => known.has(id));
}

export const REQUIRED: Record<Preset["shell"], ModuleId[]> = {
  wiki: [],
  docs: ["collections"],
  media: ["collections", "media"],
};

export function resolveModules(preset: Preset, env: string | undefined, config: unknown) {
  const defaults = env?.trim()
    ? normalizeModuleIds(env.split(",").map((id) => id.trim().toLowerCase()))
    : normalizeModuleIds(preset.modules);
  const override = config && typeof config === "object" && "enabled" in config && Array.isArray(config.enabled)
    ? normalizeModuleIds(config.enabled)
    : null;
  const requested = override ?? defaults;
  const required = REQUIRED[preset.shell];
  const enabled = normalizeModuleIds([...requested, ...required]);
  return { defaults, override, requested, required, enabled };
}

export type ModuleState = ReturnType<typeof resolveModules>;

function routeMatches(route: string, pathname: string): boolean {
  const routeSegments = route.split("/").filter(Boolean);
  const pathSegments = pathname.split("/").filter(Boolean);
  if (pathSegments.length < routeSegments.length) return false;
  return routeSegments.every((segment, index) => segment === "*" || segment === pathSegments[index]);
}

/** The module owning a path (by its declared route prefixes), if any. */
export function moduleForPath(pathname: string): ModuleDefinition | undefined {
  const path = pathname.split("?")[0].split("#")[0];
  return MODULES.find((module) => module.routes.some((route) => routeMatches(route, path)));
}
