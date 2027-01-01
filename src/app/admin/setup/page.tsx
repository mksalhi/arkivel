import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { TRAIL_ROOTS } from "@/lib/trail";
import { preset } from "@/presets";
import { getSetup } from "@/presets/setup";
import SetupControls from "./SetupControls";

export const metadata = { title: "setup" };

export default async function SetupPage() {
  const admin = await isAdmin();
  return (
    <Page trail={[TRAIL_ROOTS.admin, { label: "setup" }]} width="narrow">
      <PageHeader title="setup" kicker={admin && `${preset.name} preset`} />
      {admin ? <SetupControls setup={await getSetup()} /> : (
        <EmptyState title="admin access required" actions={<LinkButton href="/login">log in</LinkButton>} />
      )}
    </Page>
  );
}
