import type { Metadata } from "next";
import Link from "next/link";
import { Chip, CodeBlock, IndexList, IndexRow, InlineCode, Page, PageHeader, Section } from "@/components/ui";
import inventory from "@/lib/api-inventory.json";
import { createPublicApiV1OpenApiSpec } from "@/lib/public-api-v1";
import { TRAIL_ROOTS } from "@/lib/trail";
import { plural } from "@/lib/utils";
import { requireModule } from "@/modules/enabled";
import { moduleForPath } from "@/modules/registry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "API reference",
  description: "The generated Arkivel public API v1 reference.",
};

export default async function ApiDocsPage() {
  await requireModule("api");
  const spec = createPublicApiV1OpenApiSpec(process.env.NEXT_PUBLIC_BASE_URL);
  const operations = Object.entries(spec.paths).flatMap(([path, item]) =>
    Object.entries(item).map(([method, operation]) => ({ method: method.toUpperCase(), path, ...operation }))
  );
  const modules = Object.groupBy(inventory, entry =>
    moduleForPath(entry.route.replace(/\{[^}]+\}/g, "x"))?.id ?? "core"
  );

  return (
    <Page className="api-reference" trail={[TRAIL_ROOTS.reference, { label: "API reference" }]} width="narrow">
      <PageHeader
        title="API reference"
        description={`${spec.info.title} · Schema ${spec.info.version} · OpenAPI ${spec.openapi}`}
      />
      <Section title="Server">
        <CodeBlock><code>{spec.servers[0].url}</code></CodeBlock>
        <div className="flex flex-wrap gap-3">
          <a className="ui-button" href="/api/v1/openapi.json">OpenAPI</a>
          <a className="ui-button" href="/api/v1/contract">Contract</a>
          <a className="ui-button" href="/api/v1/sdk">SDK</a>
        </div>
      </Section>
      <Section title="Public endpoints">
        <p>Read published content without a token. These endpoints follow the stable v1 contract.</p>
        <div className="endpoint-group">
          {operations.map(operation => (
            <details key={operation.operationId} id={`operation-${operation.operationId}`}>
              <summary>
                <Chip>{operation.method}</Chip>{" "}
                <code>{operation.path}</code>
              </summary>
              <div className="grid gap-4">
                <p className="text-muted">{operation.tags.join(", ")} · {operation["x-arkivel-auth"]}</p>
                {operation.parameters.length > 0 && (
                  <IndexList aria-label="Parameters">
                    {operation.parameters.map(parameter => (
                      <IndexRow
                        key={`${parameter.in}-${parameter.name}`}
                        title={parameter.name}
                        detail={`${parameter.in} · ${parameter.schema.type}`}
                        meta={parameter.required ? "Required" : "Optional"}
                      />
                    ))}
                  </IndexList>
                )}
                <dl className="grid gap-2">
                  {Object.entries(operation.responses).map(([status, response]) => (
                    <div key={status} className="flex flex-wrap gap-3">
                      <dt><InlineCode>{status}</InlineCode></dt>
                      <dd>{response.description}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </details>
          ))}
        </div>
      </Section>
      <Section title="Authentication">
        <p>
          For protected routes, create a <Link href="/settings/tokens">personal access token</Link>.
          It inherits your account’s permissions. Copy it when you create it. You can revoke it in
          settings or the audit log.
        </p>
        <CodeBlock>
          <code>{`curl -H "Authorization: Bearer ark_…" ${spec.servers[0].url}/api/collections`}</code>
        </CodeBlock>
        <p>
          A missing token returns <InlineCode>401</InlineCode>. Insufficient permissions return <InlineCode>403</InlineCode>.
          Cross-origin requests require a token and an origin listed in <InlineCode>ARKIVEL_API_CORS_ORIGINS</InlineCode>.
          They never use session cookies.
        </p>
      </Section>
      <Section title="All routes">
        <p>
          {inventory.length} routes and {inventory.reduce((sum, entry) => sum + entry.methods.length, 0)} operations.
          Routes outside v1 may change between releases. Disabled modules return <InlineCode>404</InlineCode>.
        </p>
        <div className="endpoint-group">
          {Object.entries(modules).map(([name, routes]) => routes && (
            <details key={name}>
              <summary>{name === "api" ? "API" : name} · {plural(routes.length, "route", "routes")}</summary>
              <IndexList>
                {routes.map(({ route, methods }) => (
                  <IndexRow
                    key={route}
                    title={route}
                    detail={methods.map(({ method, summary }) => (
                      <div key={method}><InlineCode>{method}</InlineCode> {summary}</div>
                    ))}
                  />
                ))}
              </IndexList>
            </details>
          ))}
        </div>
      </Section>
    </Page>
  );
}
