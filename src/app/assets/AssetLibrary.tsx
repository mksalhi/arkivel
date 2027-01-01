"use client";

import { useState, useEffect, useRef } from "react";
import { File, FileAudio, FileText, FileVideo, Images, Upload } from "lucide-react";
import { SignInPage } from "@/components/SignInPage";
import { useLoggedIn } from "@/components/AdminContext";
import { Button, CardGrid, CardLink, EmptyState, FilterGroup, LoadingState, Notice, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

type Asset = {
  id: string;
  filename: string;
  mimeType: string;
  url: string;
  size: number;
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const filterOptions = [
  { value: "all", label: "All" },
  { value: "image/", label: "Images" },
  { value: "application/pdf", label: "PDFs" },
  { value: "audio/", label: "Audio" },
  { value: "video/", label: "Video" },
];

function Thumbnail({ asset }: { asset: Asset }) {
  if (asset.mimeType.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset.url} alt="" className="aspect-video bg-surface-hover object-contain" loading="lazy" />;
  }
  const Icon = asset.mimeType === "application/pdf" ? FileText
    : asset.mimeType.startsWith("audio/") ? FileAudio
    : asset.mimeType.startsWith("video/") ? FileVideo : File;
  return (
    <span className="grid aspect-video place-items-center bg-surface-hover text-accent">
      <Icon size={36} aria-hidden />
    </span>
  );
}

export default function AssetLibrary() {
  const loggedIn = useLoggedIn();
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loggedIn || uploading) return;
    const controller = new AbortController();
    const query = filter === "all" ? "" : `?mime=${encodeURIComponent(filter)}`;
    fetch(`/api/assets${query}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Could not load files");
        return response.json();
      })
      .then(setAssets)
      .catch(() => {
        if (!controller.signal.aborted) setError("Couldn’t load files. Reload the page to try again.");
      });
    return () => controller.abort();
  }, [filter, loggedIn, uploading]);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    if (!input.files?.length) return;
    setUploading(true);
    setError("");
    for (const file of Array.from(input.files)) {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/assets", { method: "POST", body: form }).catch(() => null);
      if (!response?.ok) {
        const hint = response?.status === 413 ? "Choose a file under 20 MiB." : "Check your connection and try again.";
        setError(`Couldn’t upload ${file.name}. ${hint}`);
      }
    }
    setUploading(false);
    input.value = "";
  }

  function selectFilter(value: string) {
    if (value === filter) return;
    setAssets(null);
    setFilter(value);
    setError("");
  }

  const trail = [TRAIL_ROOTS.library, { label: "Assets" }];
  if (!loggedIn) return <SignInPage trail={trail} />;
  return (
    <Page className="asset-library" trail={trail}>
      <PageHeader
        title="Asset library"
        actions={<>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleUpload} />
          <Button variant="primary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload size={18} aria-hidden /> {uploading ? "Uploading…" : "Upload files"}
          </Button>
        </>}
      />
      <FilterGroup label="Asset filters" options={filterOptions} value={filter} onChange={selectFilter} />
      {error && <Notice role="alert">{error}</Notice>}
      {!assets && !error && <LoadingState label="Loading files…" />}
      {assets?.length === 0 && (
        <EmptyState
          icon={<Images />}
          title={filter === "all" ? "No files yet" : "No matching files"}
          description={filter === "all" ? "Upload images, PDFs, audio or video to use in your pages." : undefined}
          actions={filter !== "all" && <Button onClick={() => selectFilter("all")}>Show all files</Button>}
        />
      )}
      {assets && assets.length > 0 && (
        <CardGrid>
          {assets.map(asset => (
            <CardLink
              key={asset.id}
              href={asset.url}
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
              media={<Thumbnail asset={asset} />}
              title={asset.filename}
              description={formatSize(asset.size)}
            />
          ))}
        </CardGrid>
      )}
    </Page>
  );
}
