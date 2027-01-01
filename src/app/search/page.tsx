import { preset } from "@/presets";
import DiscoverPage from "@/components/media/pages/DiscoverPage";
import WikiSearch from "./WikiSearch";

export default function SearchPage() {
  if (preset.shell === "media") return <DiscoverPage />;
  return <WikiSearch />;
}
