import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { requireModule } from "@/modules/enabled";
import ExportForm from "./ExportForm";

export const dynamic = "force-dynamic";

export default async function ExportPage() {
  await requireModule("export");
  const [admin, spaces] = await Promise.all([
    isAdmin(),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { slug: true, name: true },
    }),
  ]);
  return <ExportForm admin={admin} spaces={spaces} />;
}
