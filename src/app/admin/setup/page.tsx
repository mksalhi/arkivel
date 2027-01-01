import { SignInPage } from "@/components/SignInPage";
import { Page, PageHeader } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { TRAIL_ROOTS } from "@/lib/trail";
import { preset } from "@/presets";
import { getSetup } from "@/presets/setup";
import SetupControls from "./SetupControls";

export const metadata = { title: "setup" };

export default async function SetupPage() {
  const trail = [TRAIL_ROOTS.admin, { label: "setup" }];
  if (!await isAdmin()) return <SignInPage admin trail={trail} />;
  return (
    <Page trail={trail} width="narrow">
      <PageHeader title="setup" kicker={`${preset.name} preset`} />
      <SetupControls setup={await getSetup()} />
    </Page>
  );
}
