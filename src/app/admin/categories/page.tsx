import { redirect } from "next/navigation";
import { Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import LibraryManager from "../LibraryManager";

export default async function AdminCategoriesPage() {
  if (!await isAdmin()) redirect("/admin");
  const entries = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, name: true, parentId: true, description: true, coverImage: true,
      _count: { select: { articles: true } },
    },
  });

  return (
    <Page trail={[TRAIL_ROOTS.admin, { label: "spaces" }]}>
      <PageHeader title="spaces" description="organize the spaces shown in the library tree." />
      <LibraryManager kind="space" entries={entries} />
    </Page>
  );
}
