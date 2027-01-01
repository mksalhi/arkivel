"use client";

import { useState } from "react";
import { FileText, FolderArchive, Notebook } from "lucide-react";
import { Button, Chip, IndexList, IndexRow, Notice, Section } from "@/components/ui";
import type { ImportResult } from "@/lib/import";
import { plural } from "@/lib/utils";
import { ImportFiles, ImportPage } from "./ImportPage";

const formats: Record<string, string> = {
  md: "Markdown", markdown: "Markdown", txt: "Text", text: "Text",
  html: "HTML", htm: "HTML", json: "JSON", xml: "MediaWiki XML",
};

function formatOf(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return Object.hasOwn(formats, extension) ? formats[extension] : undefined;
}

export default function ImportForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const [error, setError] = useState("");

  function addFiles(selection: FileList) {
    const supported = Array.from(selection).filter(formatOf);
    setError(supported.length < selection.length ? "Some files were skipped. Choose a supported format." : "");
    setFiles(current => [...current, ...supported]);
    setResults(null);
  }

  async function handleImport() {
    setImporting(true);
    setError("");
    const formData = new FormData();
    files.forEach(file => formData.append("files", file));
    try {
      const response = await fetch("/api/articles/import", { method: "POST", body: formData });
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.results)) {
        setError(payload.error ?? "Import failed. Check the files and try again.");
        return;
      }
      setResults(payload.results);
      setFiles([]);
    } catch {
      setError("Import failed. Check your connection and try again.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <ImportPage description="Publish local files or bring in drafts from Notion and Obsidian.">
      <Section title="Local files">
        <ImportFiles
          multiple
          accept={Object.keys(formats).map(ext => `.${ext}`).join(",")}
          disabled={importing}
          onFiles={addFiles}
        >
          Markdown, text, HTML, JSON or MediaWiki XML
        </ImportFiles>
        {error && <Notice role="alert">{error}</Notice>}
        {files.length > 0 && (
          <>
            <IndexList aria-label="Selected files">
              {files.map((file, index) => (
                <IndexRow
                  key={`${file.name}-${index}`}
                  icon={<FileText size={18} />}
                  title={file.name}
                  detail={formatOf(file)}
                  meta={
                    <Button
                      aria-label={`Remove ${file.name}`}
                      disabled={importing}
                      onClick={() => setFiles(current => current.filter((_, i) => i !== index))}
                    >
                      Remove
                    </Button>
                  }
                />
              ))}
            </IndexList>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={handleImport} disabled={importing}>
                {importing ? "Publishing…" : `Publish ${plural(files.length, "file", "files")}`}
              </Button>
              <Button onClick={() => setFiles([])} disabled={importing}>Clear</Button>
            </div>
          </>
        )}
        <details>
          <summary className="cursor-pointer font-semibold">How files become pages</summary>
          <p className="mt-2 text-muted">
            Markdown uses the title in the front matter. HTML uses the title or first heading.
            JSON accepts one article or an array. A MediaWiki XML file can contain multiple pages.
          </p>
        </details>
      </Section>
      {results && (
        <Section title="Results" aria-live="polite">
          <IndexList>
            {results.map((result, index) => (
              <IndexRow
                key={`${result.filename}-${index}`}
                href={result.success && result.slug ? `/articles/${encodeURIComponent(result.slug)}` : undefined}
                title={result.title || result.filename}
                detail={result.success ? result.filename : result.error}
                meta={<Chip tone={result.success ? "success" : "danger"}>{result.success ? "Published" : "Failed"}</Chip>}
              />
            ))}
          </IndexList>
        </Section>
      )}
      <Section title="Other sources">
        <IndexList>
          <IndexRow href="/import/notion" title="Notion" icon={<Notebook size={19} />} detail="Save a page as a draft using an integration token." />
          <IndexRow href="/import/obsidian" title="Obsidian" icon={<FolderArchive size={19} />} detail="Import a Markdown note or a zipped vault as drafts." />
        </IndexList>
      </Section>
    </ImportPage>
  );
}
