"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Layers } from "lucide-react";
import { useFolio } from "@/components/SkinContext";
import { Button, EmptyState, Field, IndexList, IndexRow, Input, jacketFor, PageHeader, PageShelf, Sheet } from "@/components/ui";
import { NavIcon, PlusIcon } from "@/components/icons";
import { formatDate, plural } from "@/lib/utils";
import type { CollectionDTO, CollectionSummary } from "@/modules/collections/model";
import { COLLECTION_TEMPLATES, type TemplateId } from "@/modules/collections/templates";
import { api } from "./api";
import { ChoicePicker } from "./ChoicePicker";

type Props = {
  collections: CollectionSummary[];
  categories: { id: string; name: string }[];
  canEdit: boolean;
};

export function CollectionsIndex({ collections, categories, canEdit }: Props) {
  const router = useRouter();
  const folio = useFolio();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [template, setTemplate] = useState<TemplateId>("blank");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; fields: Record<string, string> } | null>(null);

  const chosen = COLLECTION_TEMPLATES.find((entry) => entry.id === template);

  const create = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    setError(null);
    const result = await api<CollectionDTO>("/api/collections", {
      method: "POST",
      body: { name: name.trim(), categoryId: categoryId || null, template },
    });
    setSaving(false);
    if (!result.ok) {
      setError({ message: result.error, fields: result.fields });
      return;
    }
    router.push(`/collections/${encodeURIComponent(result.data.slug)}`);
  };

  const close = () => setOpen(false);
  const form = open && canEdit && (
    <form
      className="collections-index-form"
      onSubmit={(event) => {
        event.preventDefault();
        create();
      }}
    >
      <Field label="name" htmlFor="collection-name" error={error?.fields.name}>
        <Input
          id="collection-name"
          value={name}
          autoFocus={!folio}
          required
          pattern=".*\S.*"
          onChange={(event) => setName(event.target.value)}
          placeholder="tasks"
          aria-invalid={Boolean(error?.fields.name)}
          aria-describedby={error?.fields.name ? "collection-name-error" : undefined}
        />
      </Field>
      <Field label="space" htmlFor="collection-space" error={error?.fields.categoryId}>
        <ChoicePicker id="collection-space" label="space" selected={[categoryId]} clearable={false} disabled={saving}
          options={[{ id: "", label: "none" }, ...categories.map((category) => ({ id: category.id, label: category.name }))]}
          onPick={(option) => setCategoryId(option?.id ?? "")} />
      </Field>
      <Field label="start from" htmlFor="collection-template" hint={chosen?.description}>
        <ChoicePicker id="collection-template" label="start from" selected={[template]} clearable={false} disabled={saving}
          options={COLLECTION_TEMPLATES.map((entry) => ({ id: entry.id, label: entry.name }))}
          onPick={(option) => {
            const entry = COLLECTION_TEMPLATES.find(item => item.id === option?.id);
            if (entry) setTemplate(entry.id);
          }} />
      </Field>
      <div className="collections-index-form-actions">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "creating…" : "create"}
        </Button>
        <Button onClick={close}>cancel</Button>
        {error && !error.fields.name && !error.fields.categoryId && <span className="ui-field-error" role="alert">{error.message}</span>}
      </div>
    </form>
  );
  const rows = collections.map((collection) => {
    const { paper, ink } = jacketFor(collection.slug);
    return (
      <IndexRow
        key={collection.id}
        href={`/collections/${encodeURIComponent(collection.slug)}`}
        icon={folio ? <span className="collection-icon" style={{ backgroundColor: paper, color: ink }}><Layers size={22} /></span> : <NavIcon name="table" />}
        title={collection.name}
        detail={collection.description}
        meta={
          <>
            {collection.category && (
              <Link href={`/categories/${encodeURIComponent(collection.category.slug)}`}>{collection.category.name}</Link>
            )}
            <span>{plural(collection.itemCount, "item", "items")}</span>
            <time dateTime={collection.updatedAt}>{!folio && "updated "}{formatDate(collection.updatedAt, folio ? "short" : "long")}</time>
          </>
        }
      />
    );
  });

  return (
    <>
      <PageHeader
        title="collections"
        description={folio ? undefined : "organize tasks, reading lists and other records in saved views."}
        actions={canEdit && (
          <Button variant={open ? "default" : "primary"} aria-expanded={open} aria-haspopup={folio ? "dialog" : undefined} onClick={() => setOpen(value => !value)}>
            <PlusIcon />{folio ? "New collection" : "new collection"}
          </Button>
        )}
      />
      {form && (folio
        ? <Sheet title="New collection" label="New collection" close={close}>{form}</Sheet>
        : <section className="collections-panel" aria-label="new collection">{form}</section>)}

      {collections.length === 0 ? (
        <EmptyState
          title="no collections yet"
          description={canEdit ? "choose a template or start with a blank table." : "nothing here yet."}
        />
      ) : folio ? (
        <PageShelf title={plural(collections.length, "collection", "collections")} label="collections">{rows}</PageShelf>
      ) : <IndexList>{rows}</IndexList>}
    </>
  );
}
