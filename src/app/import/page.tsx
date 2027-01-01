import { preset } from "@/presets";
import { requireModule } from "@/modules/enabled";
import MediaImportPage from "@/components/media/pages/ImportPage";
import ImportForm from "./ImportForm";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  if (preset.shell === "media") return <MediaImportPage />;
  await requireModule("import");
  return <ImportForm />;
}
