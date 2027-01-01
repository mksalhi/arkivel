import { SignInPage } from "@/components/SignInPage";
import { Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import LibraryManager from "../LibraryManager";

export default async function AdminCategoriesPage() {
  const trail = [TRAIL_ROOTS.admin, { label: "spaces" }];
  if (!await isAdmin()) return <SignInPage admin trail={trail} />;
  const entries = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, name: true, slug: true, parentId: true, description: true, coverImage: true,
      _count: { select: { articles: true } },
    },
  });

  return (
    <Page trail={trail} width="narrow">
      <PageHeader title="spaces" description="Organize the spaces in your library." />
      <LibraryManager kind="space" entries={entries} />
    </Page>
  );
}
