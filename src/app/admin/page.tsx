import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { isModuleEnabled } from "@/modules/enabled";
import { preset } from "@/presets";
import { EmptyState, LinkButton, Page, PageHeader, Section } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.admin];

const tools = [
  ["users", "/admin/users"],
  ["spaces", "/admin/categories"],
  ["tags", "/admin/tags"],
  ["redirects", "/admin/redirects"],
  ["setup", "/admin/setup"],
  ["import", "/import"],
  ["audit log", "/admin/audit-log"],
] as const;

export default async function AdminPage() {
  const admin = await isAdmin();
  const showImport = admin && (preset.shell === "media" || await isModuleEnabled("import"));

  return (
    <Page trail={TRAIL}>
      <PageHeader title="admin" description="manage this instance." />

      {!admin ? (
        <EmptyState
          title="admin access required"
          description="log in as an administrator to continue."
          actions={<LinkButton href="/login" variant="primary">log in</LinkButton>}
        />
      ) : (
        <Section title="operations">
          <ul className="grid gap-px border border-border bg-border sm:grid-cols-2">
            {tools.filter(([, href]) => href !== "/import" || showImport).map(([label, href]) => (
              <li key={href} className="bg-surface">
                <Link href={href} className="block px-4 py-3 text-[13px] hover:bg-surface-hover">{label}</Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  );
}
