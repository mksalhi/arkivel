import { generateSlug } from "@/lib/utils";
import { readSchema } from "@/modules/collections/properties";
import { getTemplate, type TemplateId } from "@/modules/collections/templates";
import { normalizeModuleIds, REQUIRED, type ModuleState } from "@/modules/registry";
import type { Preset, PresetCollection } from "./index";

export type ExistingCollection = { id: string; slug: string; schema: unknown };

export function templateFor(id: TemplateId) {
  const template = getTemplate(id);
  if (!template) throw new Error(`Unknown collection template: ${id}`);
  return { ...template, slug: generateSlug(template.name) };
}

function compatible(recipe: PresetCollection, row: ExistingCollection, existing: ExistingCollection[]) {
  const schema = readSchema(row.schema);
  return templateFor(recipe.template).schema.every((field) => {
    const actual = schema.find((property) => property.id === field.id);
    if (recipe.relation?.property === field.id) {
      const slug = templateFor(recipe.relation.target).slug;
      const target = existing.find((entry) => entry.slug === slug);
      return actual?.type === "relation" && actual.collectionId === target?.id;
    }
    if (actual?.type !== field.type) return false;
    if ("options" in field && "options" in actual) {
      return field.options.every((option) => actual.options.some((value) => value.id === option.id));
    }
    return true;
  });
}

export function previewPreset(entry: Preset, deployment: Preset, state: ModuleState, existing: ExistingCollection[]) {
  const create: string[] = [];
  const reuse: string[] = [];
  const conflicts: string[] = [];
  const samples: string[] = [];
  for (const recipe of entry.collections) {
    const { slug } = templateFor(recipe.template);
    const row = existing.find((entry) => entry.slug === slug);
    if (!row) {
      create.push(slug);
      if (recipe.samples) samples.push(slug);
    } else if (compatible(recipe, row, existing)) {
      reuse.push(slug);
    } else {
      conflicts.push(slug);
    }
  }
  const selected = entry.id === deployment.id ? state.enabled : state.requested;
  const needed = entry.collections.length ? normalizeModuleIds(["collections", ...REQUIRED[entry.shell]]) : [];
  const add = needed.filter((id) => !selected.includes(id));
  return { id: entry.id, name: entry.name, create, reuse, conflicts, samples, add, pinsDefaults: !!add.length && !state.override };
}

export type Preview = ReturnType<typeof previewPreset>;
