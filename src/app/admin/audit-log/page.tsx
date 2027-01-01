"use client";

import { useAdmin } from "@/components/AdminContext";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Download, SlidersHorizontal } from "lucide-react";
import { useFolio } from "@/components/SkinContext";
import { plural } from "@/lib/utils";
import { SignInPage } from "@/components/SignInPage";
import { Button, Chip, CodeBlock, DataTable, EmptyState, Field, IndexList, IndexRow, Input, LinkButton, LoadingState, Page, PageHeader, Select, Sheet } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.admin, { label: "audit log" }];

type AuditEntry = {
  id: string;
  username: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  entityLabel: string | null;
  severity: string;
  success: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

const ACTION_LABELS: Record<string, string> = {
  "admin.failed_operation": "Admin operation failed",
  "api_token.create": "API token created",
  "api_token.revoke": "API token revoked",
  "article.create": "Page created",
  "article.delete": "Page deleted",
  "article.restore": "Page restored",
  "article.status_change": "Status changed",
  "category.create": "Space created",
  "category.delete": "Space deleted",
  "collection.create": "Collection created",
  "collection.update": "Collection updated",
  "collection.delete": "Collection deleted",
  "collection.import": "Collection imported",
  "collection.item.create": "Item created",
  "collection.item.delete": "Item deleted",
  "collection.view.create": "View created",
  "collection.view.update": "View updated",
  "collection.view.delete": "View deleted",
  "export.create": "Export created",
  "preset.apply": "Preset applied",
  "revision.revert": "Revision reverted",
  "user.delete": "User deleted",
  "user.role_change": "Role changed",
};

const ACTION_COLOURS: Record<string, string> = {
  "article.delete": "text-danger",
  "category.delete": "text-danger",
  "user.delete": "text-danger",
  "revision.revert": "text-warning",
  "user.role_change": "text-warning",
  "export.create": "text-warning",
  "admin.failed_operation": "text-danger",
  "article.create": "text-success",
  "category.create": "text-success",
};

const SEVERITY_COLOURS: Record<string, string> = {
  info: "text-muted",
  warning: "text-warning",
  high: "text-warning",
  critical: "text-danger",
};

const time = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
});

function AuditDetails({ metadata }: Pick<AuditEntry, "metadata">) {
  if (!metadata || !Object.keys(metadata).length) return null;
  return (
    <details className="audit-details">
      <summary className="flex items-center cursor-pointer gap-1">Details <ChevronRight size={16} aria-hidden /></summary>
      <CodeBlock>{JSON.stringify(metadata, null, 2)}</CodeBlock>
    </details>
  );
}

export default function AuditLogPage() {
  return useAdmin() ? <AuditLog /> : <SignInPage admin trail={TRAIL} />;
}

function AuditLog() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const folio = useFolio();
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState(() => new URLSearchParams());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const url = `/api/admin/audit-log?page=${page}&${filters}`;
  const exportHref = `/api/admin/audit-log?download=1&redaction=standard&${filters}`;

  useEffect(() => {
    let current = true;
    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(data => {
        if (!current) return;
        setLogs(data.logs);
        setTotal(data.total);
        setPages(data.pages);
        setError(false);
      })
      .catch(() => { if (current) setError(true); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [url]);

  function apply(form?: HTMLFormElement) {
    const next = new URLSearchParams();
    if (form) {
      for (const [key, value] of new FormData(form)) {
        if (typeof value === "string" && value) next.set(key, value);
      }
    }
    if (next.toString() !== filters.toString() || page !== 1) setLoading(true);
    setFilters(next);
    setPage(1);
    setOpen(false);
  }

  function field(name: string) {
    return { id: `audit-${name}`, name, defaultValue: filters.get(name) ?? "" };
  }

  const form = (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 audit-filters"
      aria-label="filter log"
      onChange={event => { if (!folio) apply(event.currentTarget); }}
      onSubmit={event => { event.preventDefault(); apply(event.currentTarget); }}
    >
      <Field label="action" htmlFor="audit-action">
        <Select {...field("action")}>
          <option value="">all actions</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </Select>
      </Field>
      <Field label="actor" htmlFor="audit-actor">
        <Input {...field("actor")} placeholder="username" />
      </Field>
      <Field label="target" htmlFor="audit-target">
        <Input {...field("target")} placeholder="name or ID" />
      </Field>
      <Field label="severity" htmlFor="audit-severity">
        <Select {...field("severity")}>
          <option value="">All</option>
          <option value="info">info</option>
          <option value="warning">warning</option>
          <option value="high">high</option>
          <option value="critical">critical</option>
        </Select>
      </Field>
      <Field label="outcome" htmlFor="audit-success">
        <Select {...field("success")}>
          <option value="">All</option>
          <option value="true">succeeded</option>
          <option value="false">failed</option>
        </Select>
      </Field>
      <Field label="from" htmlFor="audit-dateFrom">
        <Input {...field("dateFrom")} type="date" />
      </Field>
      <Field label="to" htmlFor="audit-dateTo">
        <Input {...field("dateTo")} type="date" />
      </Field>
      {folio && <div className="account-actions col-span-full flex gap-3">
        <Button type="submit" variant="primary">Apply filters</Button>
        {filters.size > 0 && <Button onClick={() => apply()}>Clear</Button>}
      </div>}
    </form>
  );

  return (
    <Page trail={TRAIL} width={folio ? "narrow" : "wide"}>
      <PageHeader
        title="audit log"
        className="pages-heading"
        description={error ? null : loading ? "Loading activity…" : plural(total, "entry", "entries")}
        actions={<>
          {folio && <Button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
            <SlidersHorizontal size={16} aria-hidden /> Filters{filters.size ? ` (${filters.size})` : ""}
          </Button>}
          <LinkButton href={exportHref} prefetch={false}><Download size={16} aria-hidden /> Export</LinkButton>
        </>}
      />
      {folio ? open && <Sheet title="Filter activity" label="Audit filters" close={() => setOpen(false)}>{form}</Sheet> : form}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <p role="alert" className="ui-field-error">Could not load activity. Check your access and refresh the page.</p>
      ) : logs.length === 0 ? (
        <EmptyState
          title="no entries found"
          description={filters.size ? "no entries match these filters." : "actions taken by administrators will appear here."}
        />
      ) : folio ? (
        <IndexList aria-label="audit log">
          {logs.map(entry => (
            <IndexRow
              key={entry.id}
              title={ACTION_LABELS[entry.action] ?? entry.action}
              detail={<>
                {entry.username ?? "system"} · {entry.entityType} {entry.entityLabel ?? entry.entityId}
                <AuditDetails metadata={entry.metadata} />
              </>}
              meta={<>
                <Chip tone={!entry.success || entry.severity === "critical" ? "danger" : entry.severity === "info" ? "default" : "warning"}>
                  {entry.success ? entry.severity : `${entry.severity} / failed`}
                </Chip>
                <time dateTime={entry.createdAt}>{time.format(new Date(entry.createdAt))}</time>
              </>}
            />
          ))}
        </IndexList>
      ) : (
        <DataTable aria-label="audit log" className="min-w-[54rem]">
          <thead>
            <tr>
              <th className="w-40">time</th>
              <th>user</th>
              <th>action</th>
              <th className="w-32">severity</th>
              <th>target</th>
              <th>details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((entry) => (
              <tr key={entry.id}>
                <td className="text-muted whitespace-nowrap">
                  {time.format(new Date(entry.createdAt))}
                </td>
                <td className="font-medium text-heading">
                  {entry.username ?? <span className="text-muted italic">system</span>}
                </td>
                <td className={`font-medium ${ACTION_COLOURS[entry.action] ?? "text-foreground"}`}>
                  {ACTION_LABELS[entry.action] ?? entry.action}
                </td>
                <td className={`font-medium ${SEVERITY_COLOURS[entry.severity] ?? "text-muted"}`}>
                  {entry.success ? entry.severity : `${entry.severity} / failed`}
                </td>
                <td className="text-foreground">
                  <span className="text-muted text-xs me-1">{entry.entityType}</span>
                  {entry.entityLabel ?? entry.entityId ?? "—"}
                </td>
                <td className="ui-muted">
                  <AuditDetails metadata={entry.metadata} />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}

      {!loading && !error && pages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button disabled={page <= 1} onClick={() => { setLoading(true); setPage(page - 1); }}>
            <ChevronLeft size={16} aria-hidden /> Prev
          </Button>
          <span className="text-sm text-muted">Page {page} of {pages}</span>
          <Button disabled={page >= pages} onClick={() => { setLoading(true); setPage(page + 1); }}>
            Next <ChevronRight size={16} aria-hidden />
          </Button>
        </div>
      )}
    </Page>
  );
}
