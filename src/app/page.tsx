import LibraryPage from "@/components/media/pages/LibraryPage";
import { preset } from "@/presets";

export default async function Home() {
  if (preset.shell === "docs") {
    const { default: DocumentationHome } = await import("@/components/documentation/DocumentationHome");
    return <DocumentationHome />;
  }
  if (preset.shell === "media") return <LibraryPage />;

  const { default: WikiHome } = await import("@/components/WikiHome");
  return <WikiHome />;
}
