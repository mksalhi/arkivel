import { revalidatePath } from "next/cache";
import { getSession, requireRole } from "@/lib/auth";
import { saveModuleOverride } from "@/modules/enabled";
import { isModuleId, normalizeModuleIds } from "@/modules/registry";
import { PRESETS } from "@/presets";
import { applyPreset, getSetup, SetupConflict } from "@/presets/setup";
import { handleRouteError, readJson } from "../../collections/_shared";

/** The deployment, effective modules and additive previews for each preset. */
export async function GET() {
  const denied = requireRole(await getSession(), "admin");
  return denied ?? Response.json(await getSetup());
}

/** Apply a preview from GET with optional sample items. Never switches the shell or disables modules. */
export async function POST(request: Request) {
  const denied = requireRole(await getSession(), "admin");
  if (denied) return denied;
  const { preview, samples = false, ...other } = await readJson(request);
  const id = preview && typeof preview === "object" && "id" in preview ? preview.id : null;
  const entry = PRESETS.find((preset) => preset.id === id);
  if (!entry || typeof samples !== "boolean" || Object.keys(other).length) {
    return Response.json({ error: "expected a preset preview and an optional samples flag" }, { status: 400 });
  }
  try {
    const report = await applyPreset(entry, preview, samples);
    revalidatePath("/collections");
    return Response.json(report);
  } catch (error) {
    if (error instanceof SetupConflict) return Response.json({ error: error.message }, { status: 409 });
    if (error instanceof Error && "code" in error && (error.code === "P2002" || error.code === "P2034")) {
      return Response.json({ error: "setup changed. review the updated preview." }, { status: 409 });
    }
    return handleRouteError(error);
  }
}

/** Save the requested module IDs, excluding any additions forced by the shell. */
export async function PUT(request: Request) {
  const denied = requireRole(await getSession(), "admin");
  if (denied) return denied;
  const { enabled } = await readJson(request);
  if (!Array.isArray(enabled) || !enabled.every(isModuleId)) {
    return Response.json({ error: "enabled must be an array of module ids" }, { status: 400 });
  }
  return Response.json(await saveModuleOverride(normalizeModuleIds(enabled)));
}

/** Reset the module override to the deployment defaults. Collections are untouched. */
export async function DELETE() {
  const denied = requireRole(await getSession(), "admin");
  return denied ?? Response.json(await saveModuleOverride(null));
}
