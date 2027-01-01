import Link from "next/link";
import { BookOpen, FileInput, Files, History, KeyRound, PencilLine, Plug } from "lucide-react";
import { DocsText } from "@/components/DocsText";
import { Disclosure, InlineCode, LinkButton, Notice, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { getEnabledModules } from "@/modules/enabled";
import { MODULES } from "@/modules/registry";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Help",
  description: "Find a page, write a draft or compare earlier versions.",
};

export default async function HelpPage() {
  const enabled = new Set(await getEnabledModules());
  const guides = MODULES.filter(({ id, docs }) => enabled.has(id) && docs.help);
  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.library, { label: "Help" }]}>
      <PageHeader
        title="Help"
        description={metadata.description}
        actions={<>
          <LinkButton href="/features">Features</LinkButton>
          {enabled.has("api") && <LinkButton href="/api-docs">API reference</LinkButton>}
        </>}
      />
      <div className="grid gap-3">
        <Disclosure icon={<BookOpen />} title="Find and read pages" open>
          <ul className="grid gap-3">
            <li>Start at <Link href="/">home</Link> or open <Link href="/articles">all pages</Link>. Browse a <Link href="/categories">space</Link> by topic or follow a <Link href="/tags">tag</Link> across spaces.</li>
            <li>Press <InlineCode>⌘K</InlineCode> or <InlineCode>Ctrl+K</InlineCode> to search, jump to a section or switch skins. Open <Link href="/search">search</Link> for the full results.</li>
            <li>In Folio, open a cover and choose Start reading. Use Contents to jump to a heading. Choose Focus to hide navigation and press Escape to bring it back.</li>
            <li>Outside the editor, press <InlineCode>⌘B</InlineCode> or <InlineCode>Ctrl+B</InlineCode> to open navigation.</li>
          </ul>
        </Disclosure>
        <Disclosure icon={<PencilLine />} title="Write a page">
          <ol className="list-decimal grid gap-3 ps-5">
            <li><Link href="/login">Log in</Link> as an administrator. Open <Link href="/articles/new">New page</Link> and enter a title.</li>
            <li>In Folio, type <InlineCode>/</InlineCode> on an empty line to insert a block. Select text to format it. Type <InlineCode>[[</InlineCode> to link another page.</li>
            <li>Open Page details to choose a space and tags. Set the status to draft, review or published.</li>
            <li>Press <InlineCode>⌘S</InlineCode> or <InlineCode>Ctrl+S</InlineCode> to save.</li>
          </ol>
          <Notice>The editor keeps a draft in this browser. Saving an edit adds the previous version to the page history.</Notice>
        </Disclosure>
        <Disclosure icon={<History />} title="Compare revisions">
          <p>Open History on the page. Pick a version in each column, From and To, then choose Compare. Switch between Line and Inline to see how the text changed.</p>
          <p>Choose Attribution in Folio to find the earliest saved version of a paragraph. Follow View revision to return to that entry in the history.</p>
        </Disclosure>
        {enabled.has("import") && (
          <Disclosure icon={<FileInput />} title="Import existing pages">
            <p>Administrators can <Link href="/import">import files</Link> in Markdown, plain text, HTML, JSON or MediaWiki XML. Local files publish immediately. One JSON or XML file can contain several pages.</p>
            <p>The <Link href="/import/notion">Notion importer</Link> creates one draft from a page ID and integration token. The <Link href="/import/obsidian">Obsidian importer</Link> creates drafts from a Markdown file or zipped vault and keeps front matter and wiki links.</p>
          </Disclosure>
        )}
        {(enabled.has("assets") || enabled.has("export")) && (
          <Disclosure icon={<Files />} title="Files and exports">
            {enabled.has("assets") && <p>Use the <Link href="/assets">asset library</Link> to upload, inspect and reuse files.</p>}
            {enabled.has("export") && <p>Open <Link href="/export">Export</Link> to download pages from one space or the entire library. Check the scope before sharing an archive.</p>}
          </Disclosure>
        )}
        <Disclosure icon={<KeyRound />} title="Accounts and administration">
          <p><Link href="/login">Log in</Link> or <Link href="/register">register</Link> if your administrator allows new accounts. Open <Link href="/settings">Settings</Link> to save a reader skin and manage your sessions.</p>
          <p>Administrators can manage people, spaces, tags and redirects in <Link href="/admin">Admin</Link>. Use <Link href="/admin/setup">Setup</Link> to add collections or change modules.</p>
          <p>Hosting a new instance? Follow the <Link href="/docs">installation guide</Link>.</p>
        </Disclosure>
        {guides.length > 0 && (
          <Disclosure icon={<Plug />} title="Enabled modules">
            {guides.map(({ id, docs }) => docs.help && <p key={id}><DocsText text={docs.help} /></p>)}
            {enabled.has("api") && <p>Read the <Link href="/api-docs">API reference</Link> or inspect the <Link href="/api/v1/contract">contract</Link>, <Link href="/api/v1/openapi.json">OpenAPI document</Link> and <Link href="/api/v1/sdk">client metadata</Link>.</p>}
          </Disclosure>
        )}
      </div>
    </Page>
  );
}
