import type { ReactNode } from "react";
import { FileUp } from "lucide-react";
import { useAdmin } from "@/components/AdminContext";
import { SignInPage } from "@/components/SignInPage";
import { Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS, type TrailItem } from "@/lib/trail";

export function ImportPage({ source, description, children }: {
  source?: string;
  description: string;
  children: ReactNode;
}) {
  const trail: TrailItem[] = [TRAIL_ROOTS.library, { label: "Import", href: "/import" }];
  if (source) trail.push({ label: source });
  if (!useAdmin()) return <SignInPage admin trail={trail} />;
  return (
    <Page width="narrow" trail={trail}>
      <PageHeader title={source ? `Import from ${source}` : "Import pages"} description={description} />
      {children}
    </Page>
  );
}

export function ImportFiles({ accept, multiple, disabled, onFiles, children }: {
  accept: string;
  multiple?: boolean;
  disabled: boolean;
  onFiles: (files: FileList) => void;
  children: ReactNode;
}) {
  return (
    <label className="import-files relative grid justify-items-center gap-2 rounded border border-dashed border-border p-6 text-center">
      <FileUp size={28} aria-hidden />
      <strong>{multiple ? "Choose files" : "Choose a file"}</strong>
      <span className="text-muted">{children}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        onChange={event => {
          if (event.target.files?.length) onFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </label>
  );
}
