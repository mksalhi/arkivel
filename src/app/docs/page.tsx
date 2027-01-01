import { BookOpen, KeyRound, Layers, Server, Terminal } from "lucide-react";
import Link from "next/link";
import { CodeBlock, Disclosure, InlineCode, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { isModuleEnabled } from "@/modules/enabled";

export const metadata = { title: "Installation", description: "Run your own Arkivel with Node.js 24 and PostgreSQL." };

export default async function DocsPage() {
  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.reference, { label: "Installation" }]}>
      <PageHeader title={metadata.title} description={metadata.description} />
      <div className="grid gap-3">
        <Disclosure icon={<Terminal />} title="Get started" open>
          <p>Clone Arkivel and install the dependencies.</p>
          <CodeBlock><code>{`git clone https://github.com/mksalhi/arkivel.git
cd arkivel
npm ci
cp .env.example .env`}</code></CodeBlock>
          <p>Set the database connection and public URL in <InlineCode>.env</InlineCode>. Apply migrations and start the development server.</p>
          <CodeBlock><code>{`npm run db:deploy
npm run dev`}</code></CodeBlock>
        </Disclosure>
        <Disclosure icon={<KeyRound />} title="Create the owner">
          <p>Registration starts closed. Follow the <a href="https://github.com/mksalhi/arkivel/blob/main/docs/authentication.md">owner setup guide</a> to create the first administrator before inviting anyone.</p>
        </Disclosure>
        <Disclosure icon={<Layers />} title="Choose a preset">
          <p>The default preset is Wiki. To change it, set <InlineCode>ARKIVEL_PRESET</InlineCode> when building and running the app. In <Link href="/admin/setup">Setup</Link>, choose modules and review the collections to create.</p>
        </Disclosure>
        <Disclosure icon={<Server />} title="Deploy an instance">
          <p>Use the Docker image or a standalone Node.js server. Give each instance its own database and configuration. Apply migrations before serving traffic. Builds leave the database unchanged.</p>
        </Disclosure>
        <Disclosure icon={<BookOpen />} title="Further reading">
          <ul className="grid gap-3">
            <li><Link href="/help">User guide</Link></li>
            {await isModuleEnabled("api") && <li><Link href="/api-docs">API reference</Link></li>}
            <li><a href="https://github.com/mksalhi/arkivel/blob/main/docs/maintainer-guide.md">Maintainer guide</a></li>
          </ul>
        </Disclosure>
      </div>
    </Page>
  );
}
