import { redirect } from "next/navigation";
import { Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import LibraryManager from "../LibraryManager";

export default async function AdminTagsPage() {
  if (!await isAdmin()) redirect("/admin");
  const entries = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true, name: true, parentId: true, color: true, slug: true,
      _count: { select: { articles: true } },
    },
  });

  return (
    <Page trail={[TRAIL_ROOTS.admin, { label: "tags" }]}>
      <PageHeader title="tags" description="organize, rename or recolor the tags used across pages." />
      <LibraryManager kind="tag" entries={entries} />
    </Page>
  );
}
