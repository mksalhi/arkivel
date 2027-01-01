import { SignInPage } from "@/components/SignInPage";
import { Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { TRAIL_ROOTS } from "@/lib/trail";
import LibraryManager from "../LibraryManager";

export default async function AdminTagsPage() {
  const trail = [TRAIL_ROOTS.admin, { label: "tags" }];
  if (!await isAdmin()) return <SignInPage admin trail={trail} />;
  const entries = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true, name: true, parentId: true, color: true, slug: true,
      _count: { select: { articles: true } },
    },
  });

  return (
    <Page trail={trail} width="narrow">
      <PageHeader title="tags" description="Organize, rename or recolor the tags on your pages." />
      <LibraryManager kind="tag" entries={entries} />
    </Page>
  );
}
