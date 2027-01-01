import type { Prisma } from "@prisma/client";
import { notFound } from "next/navigation";
import { NextResponse } from "next/server";
import { cache } from "react";
import prisma from "@/lib/prisma";
import { preset } from "@/presets";
import { moduleById, resolveModules } from "./registry";
import type { ModuleDefinition, ModuleId } from "./types";

export const MODULES_SETTING_KEY = "modules";
const where = { id: MODULES_SETTING_KEY };

export async function readModuleState(db: Prisma.TransactionClient = prisma) {
  const setting = await db.systemSetting.findUnique({ where, select: { config: true } });
  return resolveModules(preset, process.env.ARKIVEL_MODULES, setting?.config);
}

export async function saveModuleOverride(enabled: ModuleId[] | null, db: Prisma.TransactionClient = prisma) {
  if (enabled === null) {
    await db.systemSetting.deleteMany({ where });
  } else {
    const data = { enabled: true, config: { enabled } };
    await db.systemSetting.upsert({ where, create: { ...where, ...data }, update: data });
  }
  return resolveModules(preset, process.env.ARKIVEL_MODULES, enabled === null ? null : { enabled });
}

export const getEnabledModules = cache(async () => (await readModuleState()).enabled);

export async function isModuleEnabled(id: ModuleId): Promise<boolean> {
  return (await getEnabledModules()).includes(id);
}

/** Server pages inside a module: 404 when the module is disabled. */
export async function requireModule(id: ModuleId): Promise<ModuleDefinition> {
  const definition = moduleById(id);
  if (!definition || !(await isModuleEnabled(id))) notFound();
  return definition;
}

/** Route handlers inside a module: the 404 JSON response to return when disabled, else null. */
export async function moduleDisabledResponse(id: ModuleId): Promise<NextResponse | null> {
  if (await isModuleEnabled(id)) return null;
  return NextResponse.json({ error: "Not Found", module: id }, { status: 404 });
}
