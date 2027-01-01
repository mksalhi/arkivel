import { isDeepStrictEqual } from "node:util";
import type { Prisma } from "@prisma/client";
import { logAudit } from "@/lib/audit";
import prisma from "@/lib/prisma";
import { createCollection, createItem } from "@/modules/collections/queries";
import { readModuleState, saveModuleOverride } from "@/modules/enabled";
import { normalizeModuleIds } from "@/modules/registry";
import { preset, PRESETS, type Preset } from "./index";
import { previewPreset, templateFor } from "./preview";

const slugs = PRESETS.flatMap((entry) => entry.collections.map((recipe) => templateFor(recipe.template).slug));

async function readSetup(db: Prisma.TransactionClient) {
  const [modules, collections] = await Promise.all([
    readModuleState(db),
    db.collection.findMany({ where: { slug: { in: slugs } }, select: { id: true, slug: true, schema: true } }),
  ]);
  return { modules, collections };
}

export async function getSetup() {
  const { modules, collections } = await readSetup(prisma);
  return {
    preset: preset.id,
    modules,
    previews: PRESETS.map((entry) => previewPreset(entry, preset, modules, collections)),
  };
}

export type Setup = Awaited<ReturnType<typeof getSetup>>;
export class SetupConflict extends Error {}

export async function applyPreset(entry: Preset, expected: unknown, samples: boolean) {
  const report = await prisma.$transaction(async (tx) => {
    const { modules, collections } = await readSetup(tx);
    const plan = previewPreset(entry, preset, modules, collections);
    if (plan.conflicts.length) throw new SetupConflict(`incompatible collections: ${plan.conflicts.join(", ")}`);
    if (!isDeepStrictEqual(plan, expected)) throw new SetupConflict("setup changed. review the updated preview.");

    const ids = new Map(collections.map((row) => [row.slug, row.id]));
    let items = 0;
    for (const recipe of entry.collections) {
      const template = templateFor(recipe.template);
      if (!plan.create.includes(template.slug)) continue;
      const schema = [...template.schema];
      const relation = recipe.relation;
      if (relation) {
        const collectionId = ids.get(templateFor(relation.target).slug);
        const index = schema.findIndex((field) => field.id === relation.property);
        if (!collectionId || index < 0) throw new SetupConflict(`cannot link ${template.name} to ${relation.target}`);
        schema[index] = { id: relation.property, name: schema[index].name, type: "relation", collectionId };
      }
      const views = (recipe.views ?? []).map(({ kind, groupBy }) => ({
        name: kind, kind, config: { ...template.views[0].config, groupBy },
      }));
      const created = await createCollection({
        slug: template.slug, name: template.name, description: template.description, schema, views: [...template.views, ...views],
      }, tx);
      ids.set(created.slug, created.id);
      if (samples && recipe.samples) {
        const { sampleItems } = await import("./samples");
        for (const item of sampleItems(recipe.template)) {
          await createItem(created, item, tx);
          items++;
        }
      }
    }
    if (plan.add.length) await saveModuleOverride(normalizeModuleIds([...modules.requested, ...plan.add]), tx);
    return { added: plan.add, created: plan.create, items };
  }, { isolationLevel: "Serializable" });

  if (report.added.length || report.created.length) {
    await logAudit("preset.apply", { type: "preset", id: entry.id, label: entry.name }, report);
  }
  return report;
}
