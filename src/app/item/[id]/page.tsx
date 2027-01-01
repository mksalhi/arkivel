import { preset } from "@/presets";
import { notFound } from "next/navigation";
import ItemPage from "@/components/media/pages/ItemPage";

export const dynamic = "force-dynamic";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  if (preset.shell !== "media") notFound();
  const [{ id }, { type }] = await Promise.all([params, searchParams]);
  return <ItemPage id={id} type={type} />;
}
