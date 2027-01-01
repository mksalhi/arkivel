"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CornerDownRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useFolio } from "@/components/SkinContext";
import { BookCover, Button, EmptyState, Field, IconButton, IndexList, IndexRow, Input, Section, Select, Sheet, Textarea } from "@/components/ui";
import { plural } from "@/lib/utils";

type Entry = {
  id: string;
  name: string;
  parentId: string | null;
  _count: { articles: number };
  description?: string | null;
  coverImage?: string | null;
  slug?: string;
  color?: string | null;
};

type Row = { entry: Entry; depth: number };

function treeRows(entries: Entry[], exclude?: string) {
  const children = Map.groupBy(entries, (entry) => entry.parentId);
  function tree(parentId: string | null, depth: number): Row[] {
    return (children.get(parentId) ?? []).flatMap((entry) => entry.id === exclude ? [] : [
      { entry, depth },
      ...tree(entry.id, depth + 1),
    ]);
  }
  return tree(null, 0);
}

function TagColor({ initial }: { initial: string }) {
  const [color, setColor] = useState(initial);
  return (
    <Field label="color" htmlFor="tag-color">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id="tag-color"
          name="color"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          placeholder="#36c"
          className="max-w-24"
        />
        {color && <span className="size-5 rounded-full border border-border-light" style={{ backgroundColor: color }} />}
        <div className="flex flex-wrap">
          {["#36c", "#2a7", "#c33", "#e90", "#808", "#069", "#666", "#333"].map((value) => (
            <IconButton key={value} label={`use color ${value}`} aria-pressed={color === value} onClick={() => setColor(value)}>
              <span className="size-4 rounded-full" style={{ backgroundColor: value }} />
            </IconButton>
          ))}
        </div>
      </div>
    </Field>
  );
}

export default function LibraryManager({ kind, entries }: { kind: "space" | "tag"; entries: Entry[] }) {
  const router = useRouter();
  const folio = useFolio();
  const [pending, startTransition] = useTransition();
  const [editor, setEditor] = useState<Entry | "new" | null>(null);
  const [filter, setFilter] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const endpoint = kind === "space" ? "/api/categories" : "/api/tags";
  const query = filter.trim().toLowerCase();
  const rows = treeRows(entries).filter(({ entry }) => entry.name.toLowerCase().includes(query));
  const editing = editor === "new" ? null : editor;

  function openEditor(entry: typeof editor) {
    setEditor(entry);
    setError("");
    setSuccess("");
  }

  function submit(url: string, method: "POST" | "PUT" | "DELETE", message: string, data?: object) {
    setError("");
    setSuccess("");
    startTransition(async () => {
      try {
        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          const result = await response.json();
          setError(result.error || "could not save changes. try again.");
          return;
        }
        setSuccess(message);
        setEditor(null);
        setSourceId("");
        router.refresh();
      } catch {
        setError("could not save changes. check your connection and try again.");
      }
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => data.get(key)?.toString().trim() || null;
    const name = field("name");
    if (!name) {
      setError("name is required");
      return;
    }

    submit(editing ? `${endpoint}/${editing.id}` : endpoint, editing ? "PUT" : "POST",
      `${kind} ${editing ? "updated" : "created"}`, {
        name,
        parentId: field("parentId"),
        ...(kind === "space" ? { description: field("description"), coverImage: field("coverImage") } : { color: field("color") }),
      });
  }

  function remove(entry: Entry) {
    const count = entry._count.articles;
    if (kind === "space" && count) {
      setSuccess("");
      setError(`"${entry.name}" has ${plural(count, "page", "pages")}. move them to another space before deleting.`);
      return;
    }
    const impact = count ? ` this removes the tag from ${plural(count, "page", "pages")}.` : "";
    if (confirm(`permanently delete "${entry.name}"?${impact}`)) {
      submit(`${endpoint}/${entry.id}`, "DELETE", `"${entry.name}" deleted.`);
    }
  }

  function merge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const source = entries.find((entry) => entry.id === sourceId);
    const targetId = new FormData(event.currentTarget).get("targetId");
    const target = entries.find((entry) => entry.id === targetId);
    if (!source || !target) return;
    if (confirm(`merge "${source.name}" into "${target.name}"? this deletes the source space.`)) {
      submit("/api/admin/categories/merge", "POST", `merged ${source.name} into ${target.name}.`, { sourceId, targetId });
    }
  }

  const title = `${editing ? "Edit" : "New"} ${kind}`;
  const close = () => openEditor(null);
  const form = editor && (
    <form
      key={editing?.id ?? "new"}
      onSubmit={save}
      onKeyDown={event => { if (!folio && event.key === "Escape") close(); }}
      inert={pending}
      className="grid gap-3"
    >
      {!folio && <h3 className="text-sm font-medium text-heading">{title}</h3>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="name" htmlFor={`${kind}-name`}>
          <Input id={`${kind}-name`} name="name" defaultValue={editing?.name} autoFocus={!folio} required />
        </Field>
        <Field label="parent" htmlFor={`${kind}-parent`}>
          <Select id={`${kind}-parent`} name="parentId" defaultValue={editing?.parentId ?? ""}>
            <option value="">none (top-level)</option>
            {treeRows(entries, editing?.id).map(({ entry, depth }) => (
              <option key={entry.id} value={entry.id}>
                {"\u00A0".repeat(depth * 4)}{depth > 0 ? "└ " : ""}{entry.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {kind === "space" ? (
        <>
          <Field label="description" htmlFor="space-description">
            <Textarea id="space-description" name="description" defaultValue={editing?.description ?? ""} />
          </Field>
          <Field label="cover image URL (optional)" htmlFor="space-cover-image">
            <Input id="space-cover-image" name="coverImage" type="url" defaultValue={editing?.coverImage ?? ""} placeholder="https://…" />
          </Field>
        </>
      ) : <TagColor initial={editing?.color ?? ""} />}
      {error && <p className="ui-field-error" role="alert">{error}</p>}
      <div className="account-actions flex gap-3">
        <Button type="submit" disabled={pending} variant="primary">{editing ? "Save" : "Create"}</Button>
        <Button onClick={close}>Cancel</Button>
      </div>
    </form>
  );

  return (
    <fieldset className="grid min-w-0 gap-8" disabled={pending} aria-busy={pending}>
      <Section aria-label={`manage ${kind}s`}>
        <div className="flex items-center justify-between gap-3">
          <Input
            type="search"
            aria-label={`filter ${kind}s`}
            placeholder={`Filter ${kind}s…`}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="min-w-0 max-w-80"
          />
          {(folio || !editor) && <Button variant="primary" className="shrink-0" onClick={() => openEditor("new")}>
            <Plus size={17} aria-hidden /> New {kind}
          </Button>}
        </div>
        {editor && (folio
          ? <Sheet title={title} label={title} close={close}>{form}</Sheet>
          : form)}
        {!editor && error && <p className="ui-field-error" role="alert">{error}</p>}
        {success && <p className="ui-muted" role="status">{success}</p>}
        {rows.length ? (
          <IndexList className="admin-entries" aria-label={`${kind}s`}>
            {rows.map(({ entry, depth }) => (
              <IndexRow
                key={entry.id}
                title={entry.name}
                icon={(depth > 0 || (folio && kind === "space")) && (
                  <span className="flex items-center gap-1">
                    {depth > 0 && <CornerDownRight size={15} style={{ marginInlineStart: `min(${(depth - 1) * 0.75}rem, 4vw)` }} />}
                    {folio && kind === "space" && entry.slug && <BookCover title={entry.name} slug={entry.slug} image={entry.coverImage} />}
                  </span>
                )}
                detail={<>
                  {kind === "tag" && entry.color && (
                    <span className="me-1 inline-block size-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  )}
                  {[kind === "tag" && entry.slug !== entry.name && entry.slug, entry.color, entry.description, plural(entry._count.articles, "page", "pages")].filter(Boolean).join(" · ")}
                </>}
                meta={
                  <div className="flex gap-1">
                    <IconButton disabled={!folio && !!editor} label={`edit ${entry.name}`} onClick={() => openEditor(entry)}><Pencil size={17} aria-hidden /></IconButton>
                    <IconButton disabled={!folio && !!editor} label={`delete ${entry.name}`} className="text-danger" onClick={() => remove(entry)}><Trash2 size={17} aria-hidden /></IconButton>
                  </div>
                }
              />
            ))}
          </IndexList>
        ) : <EmptyState title={`no ${kind}s ${query ? "found" : "yet"}`} />}
      </Section>
      {kind === "space" && !editor && entries.length > 1 && (
        <Section title="merge spaces">
          <form onSubmit={merge} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Field label="source" htmlFor="merge-source">
              <Select id="merge-source" value={sourceId} onChange={(event) => setSourceId(event.target.value)} required>
                <option value="">choose a space</option>
                {entries.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </Select>
            </Field>
            <Field label="destination" htmlFor="merge-destination">
              <Select key={sourceId} id="merge-destination" name="targetId" required disabled={!sourceId}>
                <option value="">choose a space</option>
                {treeRows(entries, sourceId).map(({ entry }) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </Select>
            </Field>
            <Button type="submit" disabled={!sourceId}>merge</Button>
          </form>
        </Section>
      )}
    </fieldset>
  );
}
