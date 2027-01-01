import Link from "next/link";
import { BookOpen, History, PencilLine, Puzzle, Users } from "lucide-react";
import { DocsText, splitFeature } from "@/components/DocsText";
import { Disclosure, FeatureItem, InlineCode, LinkButton, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { getEnabledModules } from "@/modules/enabled";
import { MODULES } from "@/modules/registry";

export const dynamic = "force-dynamic";
export const metadata = { title: "Features", description: "Explore the tools available in this library." };

export default async function FeaturesPage() {
  const enabled = new Set(await getEnabledModules());
  const features = MODULES.filter(module => enabled.has(module.id)).flatMap(module => module.docs.features);

  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.reference, { label: "Features" }]}>
      <PageHeader
        title="Features"
        description={metadata.description}
        actions={<>
          <LinkButton href="/help">Help</LinkButton>
          {enabled.has("api") && <LinkButton href="/api-docs">API reference</LinkButton>}
        </>}
      />
      <div className="grid gap-3">
        <Disclosure icon={<BookOpen />} title="Library and reader" open>
          <p>Group pages by topic in <Link href="/categories">spaces</Link>. Use <Link href="/tags">tags</Link> to connect related work, or <Link href="/search">search</Link> the titles and text of published pages.</p>
          <p>In Folio, browse illustrated covers, switch between a grid and a list, or hide navigation while you read. Open Contents to see headings and backlinks.</p>
          <p>Folio, Wiki, Editorial and Compact present the same library. Save your preferred skin in <Link href="/settings">Settings</Link>.</p>
        </Disclosure>
        <Disclosure icon={<PencilLine />} title="Editing and publishing">
          <p>Use headings, lists, links, tables and code blocks. In Folio, select text for formatting or type <InlineCode>/</InlineCode> to insert a block. The other skins keep the toolbar visible.</p>
          <p>Start with a draft, mark a page for review or publish it. Pin important pages in their space.</p>
        </Disclosure>
        <Disclosure icon={<History />} title="Revision history">
          <p>Each save keeps the previous version. Compare two versions line by line or inline, trace a paragraph to its first revision or restore an earlier edit.</p>
        </Disclosure>
        {features.length > 0 && (
          <Disclosure icon={<Puzzle />} title="Enabled modules">
            <ul className="grid gap-3">
              {features.map(line => {
                const { title, body } = splitFeature(line);
                return <FeatureItem key={line} title={title}>{body && <DocsText text={body} />}</FeatureItem>;
              })}
            </ul>
          </Disclosure>
        )}
        <Disclosure icon={<Users />} title="Administration">
          <p>Administrators manage accounts, spaces, tags, redirects and audit logs in <Link href="/admin">Admin</Link>.</p>
          <p>The <InlineCode>ARKIVEL_PRESET</InlineCode> setting selects the starting interface and default modules. Open <Link href="/admin/setup">Setup</Link> to add collections or customize modules.</p>
        </Disclosure>
      </div>
    </Page>
  );
}
