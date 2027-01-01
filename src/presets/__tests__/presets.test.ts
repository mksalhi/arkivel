import { describe, expect, it } from "vitest";
import { validateProperties } from "@/modules/collections/properties";
import { resolveModules } from "@/modules/registry";
import { PRESETS, resolvePreset } from "..";
import { previewPreset, templateFor } from "../preview";
import { sampleItems } from "../samples";

const wiki = resolvePreset(undefined);
const media = resolvePreset("media");
const courses = resolvePreset("course-workspace");
const defaults = resolveModules(wiki, undefined, null);

describe("preset setup", () => {
  it("defaults to wiki and rejects typos instead of loading a different interface", () => {
    expect(wiki.id).toBe("wiki");
    expect(resolvePreset("notes-and-tasks").shell).toBe("wiki");
    expect(resolvePreset("team-knowledge-base").modules).not.toContain("media");
    expect(() => resolvePreset("movie")).toThrow("ARKIVEL_PRESET");
  });

  it("can finish every deployment without changing its module defaults", () => {
    for (const entry of PRESETS) {
      const state = resolveModules(entry, undefined, null);
      const plan = previewPreset(entry, entry, state, []);
      expect(plan.add).toEqual([]);
      const created = new Set<string>();
      for (const recipe of entry.collections) {
        const template = templateFor(recipe.template);
        if (recipe.relation) {
          expect(created.has(templateFor(recipe.relation.target).slug)).toBe(true);
          expect(template.schema.some((field) => field.id === recipe.relation?.property)).toBe(true);
        }
        if (recipe.samples) {
          const items = sampleItems(recipe.template);
          expect(items.length).toBeGreaterThan(0);
          for (const item of items) expect(validateProperties(template.schema, item.properties).errors).toEqual({});
        }
        created.add(template.slug);
      }
      expect(plan.create).toEqual([...created]);
    }
  });

  it("adds only the missing capability, even when other defaults were disabled", () => {
    expect(previewPreset(media, wiki, defaults, [])).toMatchObject({
      add: ["media"], create: ["watchlist", "episodes"], samples: ["watchlist"], pinsDefaults: true,
    });
    const custom = resolveModules(wiki, undefined, { enabled: ["graph"] });
    expect(previewPreset(media, wiki, custom, [])).toMatchObject({ add: ["collections", "media"], pinsDefaults: false });
    const empty = resolveModules(media, undefined, { enabled: [] });
    expect(previewPreset(media, media, empty, []).add).toEqual([]);
    expect(previewPreset(courses, media, empty, []).add).toEqual(["collections"]);
  });

  it("preserves custom fields but refuses a matching slug with the wrong relation", () => {
    const watchlist = templateFor("watchlist");
    const episodes = templateFor("episodes");
    const existing = [
      { id: "w", slug: "watchlist", schema: [...watchlist.schema, { id: "review", name: "review", type: "text" }] },
      { id: "e", slug: "episodes", schema: episodes.schema.map((field) => field.id === "show"
        ? { ...field, type: "relation", collectionId: "other" } : field) },
    ];
    expect(previewPreset(media, wiki, defaults, existing)).toMatchObject({ reuse: ["watchlist"], conflicts: ["episodes"] });
    const missingField = { id: "w", slug: "watchlist", schema: watchlist.schema.filter((field) => field.id !== "release_date") };
    expect(previewPreset(media, wiki, defaults, [missingField]).conflicts).toEqual(["watchlist"]);
    existing[0].id = "other";
    expect(previewPreset(media, media, resolveModules(media, "", null), existing)).toMatchObject({
      create: [], samples: [], add: [], conflicts: [], reuse: ["watchlist", "episodes"],
    });
  });
});
