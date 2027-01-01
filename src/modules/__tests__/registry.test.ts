import { describe, expect, it } from "vitest";
import { CORE_COMMANDS, CORE_NAV } from "../core";
import { composeCommands, composeNav } from "../navigation";
import { MODULES, MODULE_IDS, moduleForPath, resolveModules } from "../registry";
import { resolvePreset, WIKI_MODULES } from "@/presets";

describe("module registry", () => {
  const wiki = resolvePreset(undefined);

  it("uses preset defaults, then environment, then an explicit override including an empty selection", () => {
    expect(resolveModules(wiki, " ", null).enabled).toEqual(WIKI_MODULES);
    expect(resolveModules(wiki, "API, graph,unknown", null).enabled).toEqual(["graph", "api"]);
    expect(resolveModules(wiki, "graph", { enabled: ["feeds", "bogus"] }).enabled).toEqual(["feeds"]);
    expect(resolveModules(wiki, "graph", { enabled: [] }).enabled).toEqual([]);
    expect(resolveModules(wiki, "graph", { enabled: "api" }).enabled).toEqual(["graph"]);
  });

  it("keeps required modules separate from every possible saved selection", () => {
    expect(MODULES).toHaveLength(9);
    for (const [id, required] of [["wiki", []], ["docs", ["collections"]], ["media", ["collections", "media"]]] as const) {
      const preset = resolvePreset(id);
      for (let mask = 0; mask < 2 ** MODULE_IDS.length; mask++) {
        const requested = MODULE_IDS.filter((_, i) => mask & (1 << i));
        const state = resolveModules(preset, "api", { enabled: requested });
        expect(state.requested).toEqual(requested);
        expect(state.required).toEqual(required);
        expect(new Set(state.enabled)).toEqual(new Set([...requested, ...required]));
      }
    }
  });

  it("maps a path to the module that owns it", () => {
    expect(moduleForPath("/graph")?.id).toBe("graph");
    expect(moduleForPath("/api/graph?center=home")?.id).toBe("graph");
    expect(moduleForPath("/assets")?.id).toBe("assets");
    expect(moduleForPath("/api/upload")?.id).toBe("assets");
    expect(moduleForPath("/import/obsidian")?.id).toBe("import");
    expect(moduleForPath("/api/import/notion")?.id).toBe("import");
    expect(moduleForPath("/api/articles/import")?.id).toBe("import");
    expect(moduleForPath("/api/export/zip")?.id).toBe("export");
    expect(moduleForPath("/api/v1/openapi.json")?.id).toBe("api");
    expect(moduleForPath("/api-docs")?.id).toBe("api");
    expect(moduleForPath("/feed.xml")?.id).toBe("feeds");
    expect(moduleForPath("/feed/atom")?.id).toBe("feeds");
    expect(moduleForPath("/share/abc123")?.id).toBe("share");
    expect(moduleForPath("/api/articles/clx1/share-token")?.id).toBe("share");
    expect(moduleForPath("/api/articles/clx1")).toBeUndefined();
    expect(moduleForPath("/graphs")).toBeUndefined();
    expect(moduleForPath("/articles/graph")).toBeUndefined();
    expect(moduleForPath("/")).toBeUndefined();
  });

  it("composes navigation from the core list plus enabled modules, by section and access", () => {
    const everyone = { admin: false, loggedIn: false };
    const admin = { admin: true, loggedIn: true };

    expect(composeNav("library", WIKI_MODULES, everyone).map((entry) => entry.label)).toEqual([
      "all pages",
      "tags",
      "collections",
      "graph",
    ]);
    expect(composeNav("library", ["assets"], everyone).map((entry) => entry.label)).toEqual(["all pages", "tags"]);
    expect(composeNav("footer", [], everyone)).toEqual([]);
    expect(composeNav("footer", [], admin).map((entry) => entry.label)).toEqual(["settings"]);
    expect(CORE_NAV.every((entry) => entry.order > 0)).toBe(true);
  });

  it("only offers page creation to admins in both navigation and search", () => {
    for (const admin of [false, true]) {
      const member = { admin, loggedIn: true };
      expect(composeNav("top", [], member).some(entry => entry.href === "/articles/new")).toBe(admin);
      expect(composeCommands([], member).some(entry => entry.href === "/articles/new")).toBe(admin);
    }
  });

  it("composes palette commands with core entries first and module commands after", () => {
    const labels = composeCommands(WIKI_MODULES, { admin: true, loggedIn: true }).map(
      (command) => command.label,
    );
    expect(labels.slice(0, CORE_COMMANDS.length)).toEqual(CORE_COMMANDS.map((command) => command.label));
    expect(labels).toContain("graph");
    expect(labels).toContain("api reference");

    const visitor = composeCommands(["graph"], { admin: false, loggedIn: false }).map((command) => command.label);
    expect(visitor).toEqual(["all pages", "inbox", "tags", "search", "home", "graph"]);
  });
});
