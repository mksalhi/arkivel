"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { Button, Field, Input, Notice } from "@/components/ui";
import { ImportPage } from "../ImportPage";

export default function NotionImportForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ slug?: string; title?: string; error?: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/import/notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      setResult(data);
      if (res.ok) form.reset();
    } catch {
      setResult({ error: "Import failed. Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ImportPage source="Notion" description="Share the page with your Notion integration, then import it as a draft.">
      <form onSubmit={handleSubmit} className="transfer-form grid gap-6">
        <Field label="Integration token" htmlFor="notion-token">
          <Input id="notion-token" type="password" name="accessToken" autoComplete="off" disabled={loading} required />
        </Field>
        <Field label="Page ID" htmlFor="notion-page-id" hint="Copy the 32-character ID from the page URL.">
          <Input id="notion-page-id" name="pageId" aria-describedby="notion-page-id-hint" spellCheck={false} disabled={loading} required />
        </Field>
        <Button type="submit" variant="primary" disabled={loading}>
          <ArrowDownToLine size={18} aria-hidden /> {loading ? "Importing…" : "Import draft"}
        </Button>
      </form>
      {result && (
        <Notice role={result.error ? "alert" : "status"}>
          {result.error && <p>{result.error}</p>}
          {result.slug && (
            <Link href={`/articles/${encodeURIComponent(result.slug)}`}>
              {result.error ? "Open existing page" : `Open draft “${result.title}”`}
            </Link>
          )}
        </Notice>
      )}
    </ImportPage>
  );
}
