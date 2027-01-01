"use client";

import Link from "next/link";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, type FormEventHandler, type ReactNode, type RefObject } from "react";
import CategorySelect, { type CategoryOption } from "@/components/CategorySelect";
import { useFolio } from "@/components/SkinContext";
import TagPicker from "@/components/TagPicker";
import TiptapEditor, { type TiptapEditorHandle } from "@/components/editor/TiptapEditor";
import { Button, Field, Input, Page, PageHeader, Select, ToggleSwitch } from "@/components/ui";
import type { TrailItem } from "@/lib/trail";

export type ArticleEditorAutoSaveStatus = "clean" | "unsaved" | "saved" | "restored";

type ArticleEditorFormProps = {
  heading: ReactNode;
  trail: TrailItem[];
  articleLinks?: { article: string; history: string };
  onSubmit: FormEventHandler<HTMLFormElement>;
  title: string;
  onTitleChange: (title: string) => void;
  titlePlaceholder?: string;
  slugField?: {
    value: string;
    onChange: (slug: string) => void;
  };
  categories: CategoryOption[];
  categoryId: string;
  onCategoryChange: (categoryId: string) => void;
  tagIds: string[];
  onTagChange: (tagIds: string[]) => void;
  editorRef: RefObject<TiptapEditorHandle | null>;
  initialContent: string;
  onEditorUpdate: () => void;
  autoSaveStatus: ArticleEditorAutoSaveStatus;
  status: string;
  onStatusChange: (status: string) => void;
  isPinned: boolean;
  onPinnedChange: (isPinned: boolean) => void;
  editSummaryField?: {
    value: string;
    onChange: (summary: string) => void;
  };
  saving: boolean;
  submitLabel: string;
  savingLabel: string;
  onCancel: () => void;
  deleteAction?: {
    deleting: boolean;
    onDelete: () => void | Promise<void>;
  };
};

const AUTOSAVE_COPY: Record<ArticleEditorAutoSaveStatus, string> = {
  clean: "",
  restored: "draft restored",
  unsaved: "saving draft…",
  saved: "draft saved",
};

/** `⌘S` / `Ctrl+S` submits the form instead of opening the browser's save dialog. */
function useSaveShortcut(formRef: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (event.target instanceof Element && event.target.closest('[role="dialog"]')) return;
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [formRef]);
}

export default function ArticleEditorForm({
  heading,
  trail,
  articleLinks,
  onSubmit,
  title,
  onTitleChange,
  titlePlaceholder,
  slugField,
  categories,
  categoryId,
  onCategoryChange,
  tagIds,
  onTagChange,
  editorRef,
  initialContent,
  onEditorUpdate,
  autoSaveStatus,
  status,
  onStatusChange,
  isPinned,
  onPinnedChange,
  editSummaryField,
  saving,
  submitLabel,
  savingLabel,
  onCancel,
  deleteAction,
}: ArticleEditorFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  useSaveShortcut(formRef);

  const folio = useFolio();
  const save = (
    <Button type="submit" variant="primary" disabled={saving} aria-keyshortcuts="Meta+S Control+S">
      <span>{saving ? savingLabel : submitLabel}</span>
    </Button>
  );
  const cancel = <Button onClick={onCancel}>Cancel</Button>;
  const space = (
    <Field htmlFor="article-category" label="space">
      <CategorySelect id="article-category" value={categoryId} onChange={onCategoryChange} categories={categories} />
    </Field>
  );
  const publication = (
    <Field htmlFor="article-status" label="status">
      <Select id="article-status" value={status} onChange={event => onStatusChange(event.target.value)}>
        <option value="draft">draft</option>
        <option value="review">review</option>
        <option value="published">published</option>
      </Select>
    </Field>
  );
  const tags = (
    <fieldset className="ui-field min-w-0">
      <legend className="ui-label">tags</legend>
      <TagPicker selectedTagIds={tagIds} onChange={onTagChange} />
    </fieldset>
  );
  const url = slugField && (
    <Field label="slug (url path)" htmlFor="article-slug">
      <div className="flex items-center gap-1 text-[13px] text-muted">
        <span>/articles/</span>
        <Input
          id="article-slug"
          value={slugField.value}
          onChange={event => slugField.onChange(event.target.value)}
          required
          className="min-w-0 flex-1 font-mono"
        />
      </div>
    </Field>
  );
  const summary = editSummaryField && (
    <Field label="edit summary" htmlFor="edit-summary">
      <Input
        id="edit-summary"
        value={editSummaryField.value}
        onChange={event => editSummaryField.onChange(event.target.value)}
        placeholder="what changed?"
      />
    </Field>
  );
  const pin = (
    <label className="flex items-center gap-2 text-[13px]">
      <ToggleSwitch checked={isPinned} onClick={() => onPinnedChange(!isPinned)} aria-label="pin to the space page" />
      pin to the space page
    </label>
  );
  const autosave = <span aria-live="polite">{AUTOSAVE_COPY[autoSaveStatus]}</span>;

  return (
    <Page
      trail={folio ? undefined : trail}
      footer={false}
      className={folio ? "folio-editor" : undefined}
    >
      {!folio && articleLinks && (
        <nav className="article-tabbar" aria-label="page sections">
          <Link href={articleLinks.article} className="article-tab">page</Link>
          <span aria-current="page" className="article-tab article-tab-active">edit</span>
          <Link href={articleLinks.history} className="article-tab">history</Link>
        </nav>
      )}
      {folio ? <h1 className="ui-sr-only">{heading}</h1> : <PageHeader title={heading} />}

      <form ref={formRef} onSubmit={onSubmit} className={folio ? "folio-manuscript" : "space-y-4"}>
        {folio ? (
          <>
            <div className="manuscript-actions">
              {cancel}
              {autosave}
              {save}
            </div>
            <textarea
              id="article-title"
              className="folio-editor-title"
              dir="auto"
              value={title}
              onChange={event => onTitleChange(event.target.value.replace(/\n/g, " "))}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  editorRef.current?.focus("start");
                }
              }}
              placeholder="Untitled"
              aria-label="page title"
              rows={1}
              required
              autoComplete="off"
              spellCheck
            />
            <div className="manuscript-details">
              {publication}
              <details>
                <summary>
                  <SlidersHorizontal size={16} aria-hidden /> Page details <ChevronDown size={15} aria-hidden />
                </summary>
                <div className="manuscript-fields">
                  {space}
                  {tags}
                  {pin}
                  {url}
                  {summary}
                </div>
              </details>
              {articleLinks && <Link href={articleLinks.history}>History</Link>}
            </div>
          </>
        ) : (
          <>
            <Field label="title" htmlFor="article-title">
              <Input
                id="article-title"
                value={title}
                onChange={event => onTitleChange(event.target.value)}
                placeholder={titlePlaceholder}
                required
              />
            </Field>
            {url}
            <div className="grid gap-4 md:grid-cols-2">{space}{tags}</div>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
              <span className="ui-label">content</span>
              {autosave}
            </div>
          </>
        )}

        <TiptapEditor
          ref={editorRef}
          variant={folio ? "document" : "form"}
          content={initialContent}
          placeholder="write, or type '/' for blocks and [[ for page links"
          articleTitle={title}
          onUpdate={onEditorUpdate}
        />

        {!folio && (
          <>
            <div className="grid gap-4 md:grid-cols-2">{publication}{pin}</div>
            {summary}
          </>
        )}
        <div className={folio ? "manuscript-end" : "flex items-center justify-between border-t border-border pt-3"}>
          {folio ? (
            <span>Type / for blocks or select text to format.</span>
          ) : (
            <div className="flex gap-2">{save}{cancel}</div>
          )}
          {deleteAction && (
            <Button variant="danger" onClick={deleteAction.onDelete} disabled={deleteAction.deleting}>
              {deleteAction.deleting ? "deleting…" : "delete page"}
            </Button>
          )}
        </div>
      </form>
    </Page>
  );
}
