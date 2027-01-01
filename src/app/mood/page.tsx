import { preset } from "@/presets";
import { notFound } from "next/navigation";
import MoodPage from "@/components/media/pages/MoodPage";

export const dynamic = "force-dynamic";

export default function Page() {
  if (preset.shell !== "media") notFound();
  return <MoodPage />;
}
