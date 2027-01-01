"use client";

import { useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { Button, Chip, IndexList, IndexRow, Notice, Section } from "@/components/ui";
import { plural } from "@/lib/utils";
import { ImportFiles, ImportPage } from "../ImportPage";

interface ImportResult {
  slug: string;
  title: string;
  created: boolean;
}

export default function ObsidianImportForm() {
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function handleImport() {
    if (!file) {
      setError("Choose a Markdown note or a zipped vault first.");
      return;
    }
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    try {
      const res = await fetch("/api/import/obsidian", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Import failed. Check the file and try again.");
        return;
      }
      setResults(data.results);
      setFile(null);
    } catch {
      setError("Import failed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const created = results?.filter(r => r.created).length ?? 0;
  return (
    <ImportPage source="Obsidian" description="Keep note titles, tags and wiki links. Each new note becomes a draft.">
      <div className="transfer-form grid gap-6">
        <ImportFiles
          accept=".md,.zip"
          disabled={loading}
          onFiles={files => {
            setFile(files[0]);
            setError("");
            setResults(null);
          }}
        >
          {file ? file.name : "Markdown note (.md) or zipped vault (.zip)"}
        </ImportFiles>
        {error && <Notice role="alert">{error}</Notice>}
        <Button variant="primary" disabled={loading} onClick={handleImport}>
          <ArrowDownToLine size={18} aria-hidden /> {loading ? "Importing…" : "Import notes"}
        </Button>
      </div>
      {results && (
        <Section title={`${plural(created, "draft", "drafts")} created · ${results.length - created} skipped`} aria-live="polite">
          <IndexList>
            {results.map((r, index) => (
              <IndexRow
                key={`${r.slug}-${index}`}
                title={r.title}
                href={`/articles/${encodeURIComponent(r.slug)}`}
                meta={<Chip tone={r.created ? "success" : "default"}>{r.created ? "Created" : "Already exists"}</Chip>}
              />
            ))}
          </IndexList>
        </Section>
      )}
    </ImportPage>
  );
}
