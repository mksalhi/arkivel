import { ArrowRightLeft, FileInput, History, LibraryBig, Settings2, Tags, Users } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { isModuleEnabled } from "@/modules/enabled";
import { preset } from "@/presets";
import { SignInPage } from "@/components/SignInPage";
import { IndexList, IndexRow, Page, PageHeader, Section } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default async function AdminPage() {
  const admin = await isAdmin();
  if (!admin) return <SignInPage admin trail={[TRAIL_ROOTS.admin]} />;
  const showImport = (preset.shell === "media" || await isModuleEnabled("import"));

  return (
    <Page trail={[TRAIL_ROOTS.admin]} width="narrow">
      <PageHeader title="admin" />

      <Section title="instance">
        <IndexList>
          <IndexRow icon={<Settings2 size={19} />} href="/admin/setup" title="Setup" detail="Add collections from presets and manage modules" />
          <IndexRow icon={<Users size={19} />} href="/admin/users" title="Users" detail="Review accounts and change roles" />
          <IndexRow icon={<History size={19} />} href="/admin/audit-log" title="Audit log" detail="Review and export administrator activity" />
        </IndexList>
      </Section>
      <Section title="library">
        <IndexList>
          <IndexRow icon={<LibraryBig size={19} />} href="/admin/categories" title="Spaces" detail="Organize the library and merge spaces" />
          <IndexRow icon={<Tags size={19} />} href="/admin/tags" title="Tags" detail="Rename tags and change their colors" />
          <IndexRow icon={<ArrowRightLeft size={19} />} href="/admin/redirects" title="Redirects" detail="Send old links to a new address" />
          {showImport && (
            <IndexRow icon={<FileInput size={19} />} href="/import" title="Import" detail={preset.shell === "media" ? "Bring titles into your library" : "Bring existing pages into your library"} />
          )}
        </IndexList>
      </Section>
    </Page>
  );
}
