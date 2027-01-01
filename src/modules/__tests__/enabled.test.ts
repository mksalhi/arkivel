import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/presets", async (load) => {
  const { resolvePreset } = await load<typeof import("@/presets")>();
  return { preset: resolvePreset("wiki") };
});

const findUnique = vi.hoisted(() => vi.fn());
vi.mock("@/lib/prisma", () => ({ default: { systemSetting: { findUnique } } }));

import { getEnabledModules, isModuleEnabled, moduleDisabledResponse, requireModule } from "../enabled";

describe("enabled modules (server)", () => {
  beforeEach(() => {
    findUnique.mockReset();
    findUnique.mockResolvedValue(null);
    vi.stubEnv("ARKIVEL_MODULES", undefined);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("uses the wiki defaults when the environment and the override are both absent", async () => {
    expect(await getEnabledModules()).toEqual(["collections", "graph", "assets", "import", "export", "api", "feeds", "share"]);
    expect(findUnique).toHaveBeenCalledWith({ where: { id: "modules" }, select: { config: true } });
  });

  it("reads ARKIVEL_MODULES when there is no override", async () => {
    process.env.ARKIVEL_MODULES = "graph,api,unknown";
    expect(await getEnabledModules()).toEqual(["graph", "api"]);
  });

  it("lets the modules system setting override the environment", async () => {
    process.env.ARKIVEL_MODULES = "graph,api";
    findUnique.mockResolvedValue({ config: { enabled: ["feeds", "bogus"] } });
    expect(await getEnabledModules()).toEqual(["feeds"]);
    expect(await isModuleEnabled("feeds")).toBe(true);
    expect(await isModuleEnabled("graph")).toBe(false);
  });

  it("does not silently enable modules when the stored selection cannot be read", async () => {
    process.env.ARKIVEL_MODULES = "share";
    findUnique.mockRejectedValue(new Error("no database"));
    await expect(getEnabledModules()).rejects.toThrow("no database");
  });

  it("gates pages with notFound and route handlers with a 404 json response", async () => {
    process.env.ARKIVEL_MODULES = "graph";

    expect((await requireModule("graph")).id).toBe("graph");
    await expect(requireModule("assets")).rejects.toThrow();

    expect(await moduleDisabledResponse("graph")).toBeNull();
    const response = await moduleDisabledResponse("assets");
    expect(response?.status).toBe(404);
    expect(await response?.json()).toEqual({ error: "Not Found", module: "assets" });
  });
});
