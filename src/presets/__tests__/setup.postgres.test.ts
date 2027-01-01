// @vitest-environment node
import { expect, it, vi } from "vitest";
import prisma from "@/lib/prisma";
import { saveModuleOverride } from "@/modules/enabled";
import { resolvePreset } from "..";
import * as samples from "../samples";
import { applyPreset, getSetup, SetupConflict } from "../setup";

vi.mock("@/lib/auth", () => ({ getSession: async () => null }));

const url = new URL(process.env.DATABASE_URL || "postgresql://localhost/");
const fixture = process.env.CI && url.hostname === "127.0.0.1" && url.pathname === "/arkivel_e2e";

it.runIf(fixture)("rolls back a failed seed and commits only one concurrent retry", async () => {
  expect(await prisma.collection.count()).toBe(0);
  vi.stubEnv("ARKIVEL_MODULES", "graph");
  const notes = resolvePreset("notes-and-tasks");
  const before = await getSetup();
  expect(before.modules.override).toBeNull();
  const plan = before.previews.find((preview) => preview.id === notes.id);
  const apply = () => applyPreset(notes, plan, true);
  vi.spyOn(samples, "sampleItems").mockReturnValueOnce([
    { title: "first", properties: {} },
    { title: "", properties: {} },
  ]);

  await expect(apply()).rejects.toThrow("title is required");
  expect(await getSetup()).toEqual(before);
  expect(await prisma.collectionItem.count()).toBe(0);

  const attempts = await Promise.allSettled([apply(), apply()]);
  const failure = attempts.find((attempt) => attempt.status === "rejected");
  expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
  if (!(failure?.reason instanceof SetupConflict)) expect(["P2002", "P2034"]).toContain(failure?.reason.code);
  expect(await prisma.collection.count()).toBe(2);
  expect(await prisma.collectionItem.count()).toBe(6);
  expect(await prisma.auditLog.count({ where: { action: "preset.apply" } })).toBe(1);
  expect((await getSetup()).modules.override).toEqual(["collections", "graph"]);
  await saveModuleOverride(null);
});
