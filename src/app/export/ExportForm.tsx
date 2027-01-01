"use client";

import { useState } from "react";
import { Download, FileArchive, FileText } from "lucide-react";
import { Button, Field, Notice, Page, PageHeader, Select } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default function ExportForm({ admin, spaces }: {
  admin: boolean;
  spaces: { slug: string; name: string }[];
}) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleExport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const category = String(data.get("category") ?? "");
    const format = data.get("format") === "zip" ? "zip" : "markdown";
    setLoading(true);
    setFailed(false);
    try {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const res = await fetch(`/api/export/${format}${query}`);
      if (!res.ok) throw new Error("Export failed");

      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      const base = category ? `wiki-export-${category}` : "wiki-export";
      link.download = `${base}.${format === "zip" ? "zip" : "md"}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.library, { label: "Export" }]}>
      <PageHeader
        title="Export pages"
        description={admin
          ? "Download your whole library or just one space."
          : "Download published pages as a single Markdown file."}
      />
      <form className="transfer-form grid gap-6" onSubmit={handleExport}>
        <Field label="Space" htmlFor="export-space">
          <Select name="category" id="export-space">
            <option value="">All spaces</option>
            {spaces.map(space => <option key={space.slug} value={space.slug}>{space.name}</option>)}
          </Select>
        </Field>
        {admin && (
          <fieldset className="export-formats grid gap-3">
            <legend className="ui-label mb-2">File format</legend>
            <label className="flex cursor-pointer items-center gap-3">
              <FileText aria-hidden />
              <span className="flex-1">
                <strong>Markdown</strong>
                <span className="block text-muted">One .md file with all published pages.</span>
              </span>
              <input type="radio" name="format" value="markdown" defaultChecked />
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <FileArchive aria-hidden />
              <span className="flex-1">
                <strong>ZIP archive</strong>
                <span className="block text-muted">One file per page, including drafts, grouped by space.</span>
              </span>
              <input type="radio" name="format" value="zip" />
            </label>
          </fieldset>
        )}
        {failed && <Notice role="alert">The download failed. Check your connection and try again.</Notice>}
        <Button type="submit" variant="primary" disabled={loading}>
          <Download size={18} aria-hidden /> {loading ? "Preparing download…" : "Download"}
        </Button>
      </form>
    </Page>
  );
}
