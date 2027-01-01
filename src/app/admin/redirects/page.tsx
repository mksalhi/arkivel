import { isAdmin } from "@/lib/auth";
import { SignInPage } from "@/components/SignInPage";
import prisma from "@/lib/prisma";
import RedirectsManager from "./RedirectsManager";
import { Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export const dynamic = "force-dynamic";

const TRAIL = [TRAIL_ROOTS.admin, { label: "redirects" }];

export default async function AdminRedirectsPage() {
  if (!await isAdmin()) return <SignInPage admin trail={TRAIL} />;

  const redirects = await prisma.redirect.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <Page trail={TRAIL} width="narrow">
      <PageHeader
        title="redirects"
        description="Renaming a page slug creates a redirect automatically. Add a redirect for any other old link."
      />

      <RedirectsManager redirects={redirects} />
    </Page>
  );
}
