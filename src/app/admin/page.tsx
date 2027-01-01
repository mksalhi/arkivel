import { isAdmin } from "@/lib/auth";
import { isModuleEnabled } from "@/modules/enabled";
import { preset } from "@/presets";
import { EmptyState, IndexList, IndexRow, LinkButton, Page, PageHeader, Section } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default async function AdminPage() {
  const admin = await isAdmin();
  const showImport = admin && (preset.shell === "media" || await isModuleEnabled("import"));

  return (
    <Page trail={[TRAIL_ROOTS.admin]} width="narrow">
      <PageHeader title="admin" />

      {!admin ? (
        <EmptyState
          title="admin access required"
          description="log in as an administrator to continue."
          actions={<LinkButton href="/login" variant="primary">log in</LinkButton>}
        />
      ) : (
        <>
          <Section title="instance">
            <IndexList>
              <IndexRow href="/admin/setup" title="setup" detail="add collections from presets and manage modules" />
              <IndexRow href="/admin/users" title="users" detail="review accounts and change roles" />
              <IndexRow href="/admin/audit-log" title="audit log" detail="review and export administrator activity" />
            </IndexList>
          </Section>
          <Section title="library">
            <IndexList>
              <IndexRow href="/admin/categories" title="spaces" detail="organize the library tree and merge spaces" />
              <IndexRow href="/admin/tags" title="tags" detail="rename tags and change their colors" />
              <IndexRow href="/admin/redirects" title="redirects" detail="send old page links to a new address" />
              {showImport && (
                <IndexRow href="/import" title="import" detail={preset.shell === "media" ? "bring titles into your library" : "bring existing pages into your library"} />
              )}
            </IndexList>
          </Section>
        </>
      )}
    </Page>
  );
}
