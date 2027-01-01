import { preset } from "@/presets";
import { notFound } from "next/navigation";
import DocumentationHome from "@/components/documentation/DocumentationHome";
export default async function VersionPage({ params }: { params: Promise<{ version: string }> }) {
  if (preset.shell !== "docs") notFound();
  return <DocumentationHome version={(await params).version} />;
}
export const dynamic = "force-dynamic";
