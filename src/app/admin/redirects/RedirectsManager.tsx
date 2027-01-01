"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { Button, EmptyState, Field, IndexList, IndexRow, Input } from "@/components/ui";

type RedirectRow = { id: string; fromSlug: string; toSlug: string; createdAt: Date | string };

export default function RedirectsManager({ redirects }: { redirects: RedirectRow[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, startTransition] = useTransition();

  function save(data: { id: string } | { fromSlug: string; toSlug: string }, form?: HTMLFormElement) {
    setError("");
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/redirects", {
          method: "id" in data ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          const result = await response.json();
          setError(result.error || "could not save the redirect. try again.");
          return;
        }
        form?.reset();
        router.refresh();
      } catch {
        setError("could not save changes. check your connection and try again.");
      }
    });
  }

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    save({ fromSlug: String(data.get("fromSlug")).trim(), toSlug: String(data.get("toSlug")).trim() }, form);
  }

  function handleDelete(row: RedirectRow) {
    if (confirm(`delete the redirect from ${row.fromSlug} to ${row.toSlug}?`)) save({ id: row.id });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Field label="from slug (old)" htmlFor="redirect-from">
          <Input
            id="redirect-from"
            name="fromSlug"
            disabled={saving}
            placeholder="old-page-slug"
            required
          />
        </Field>
        <Field label="to slug (new)" htmlFor="redirect-to">
          <Input
            id="redirect-to"
            name="toSlug"
            disabled={saving}
            placeholder="new-page-slug"
            required
          />
        </Field>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "saving…" : "add redirect"}
        </Button>
        {error && <p className="ui-field-error col-span-full" role="alert">{error}</p>}
      </form>

      {redirects.length === 0 ? (
        <EmptyState
          title="no redirects yet"
          description="add one above to send an old slug to its new page."
        />
      ) : (
        <IndexList aria-label="redirects">
          {redirects.map((row) => (
            <IndexRow
              key={row.id}
              title={`${row.fromSlug} → ${row.toSlug}`}
              detail={`created ${formatDate(row.createdAt)}`}
              meta={
                <Button disabled={saving} variant="danger" aria-label={`delete redirect from ${row.fromSlug}`} onClick={() => handleDelete(row)}>
                  delete
                </Button>
              }
            />
          ))}
        </IndexList>
      )}
    </div>
  );
}
