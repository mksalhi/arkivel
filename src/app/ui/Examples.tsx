"use client";

import { useState } from "react";
import { useChangeSkin, useSkin } from "@/components/SkinContext";
import { Check, X } from "lucide-react";
import {
  BookCover, Button, Chip, DataTable, EmptyState, Field, FilterGroup, IconButton, Input, LoadingState, Notice,
  Section, Select, Sheet, SkinChoices, ToggleSwitch,
} from "@/components/ui";

export default function Examples() {
  const [title, setTitle] = useState("Field notes");
  const [pinned, setPinned] = useState(false);
  const [state, setState] = useState("ready");
  const invalid = !title.trim();

  function reset() {
    setTitle("Field notes");
    setPinned(false);
    setState("ready");
  }

  return (
    <Section title="controls">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="page title" htmlFor="example-title" error={invalid && "enter a title for the preview."}>
          <div className="flex gap-1">
            <Input
              id="example-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={invalid}
              aria-describedby={invalid ? "example-title-error" : undefined}
            />
            <IconButton label="clear title" onClick={() => setTitle("")} disabled={!title}><X size={16} /></IconButton>
          </div>
        </Field>
        <Field label="preview state" htmlFor="example-state">
          <Select id="example-state" value={state} onChange={(event) => setState(event.target.value)}>
            <option>ready</option>
            <option>loading</option>
            <option>empty</option>
            <option>error</option>
          </Select>
        </Field>
      </div>
      <label className="flex items-center gap-2">
        <ToggleSwitch checked={pinned} onClick={() => setPinned(!pinned)} /> pin to space
      </label>
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" disabled={invalid || state === "ready"} onClick={() => setState("ready")}><Check size={16} aria-hidden="true" /> show preview</Button>
        <Button onClick={reset}>reset</Button>
        <Button variant="danger" disabled={state === "empty"} onClick={() => setState("empty")}>clear preview</Button>
      </div>
      {state === "loading" && <LoadingState label="loading preview…" />}
      {state === "empty" && <EmptyState title="no preview" actions={<Button onClick={reset}>restore example</Button>} />}
      {state === "error" && <Notice role="alert">preview unavailable. reset the example to try again.</Notice>}
      {state === "ready" && <Notice role="status">{title.trim() || "untitled"}{pinned && " · pinned"}</Notice>}
    </Section>
  );
}

const pages = [
  { name: "Field notes", status: "published", tone: "success" },
  { name: "Reading list", status: "in review", tone: "warning" },
  { name: "Archive", status: "unavailable", tone: "danger" },
] as const;

export function TableExample() {
  const [filter, setFilter] = useState("all");
  return (
    <Section title="tables and states">
      <FilterGroup
        label="page status"
        options={["all", ...pages.map((page) => page.status)].map((value) => ({ value, label: value }))}
        value={filter}
        onChange={setFilter}
      />
      <DataTable aria-label="example page states">
        <thead><tr><th>page</th><th>status</th></tr></thead>
        <tbody>
          {pages.filter((page) => filter === "all" || page.status === filter).map((page) => (
            <tr key={page.name}>
              <td>{page.name}</td>
              <td><Chip tone={page.tone}>{page.status}</Chip></td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </Section>
  );
}

export function SkinExample() {
  const skin = useSkin();
  const changeSkin = useChangeSkin();
  return <SkinChoices value={skin} onChange={changeSkin} />;
}

export function CoverExample() {
  const [selected, setSelected] = useState("");
  return (
    <Section title="Book covers and sheets">
      <div className="flex flex-wrap gap-5">
        {["Field notes", "Design", "Travel", "Science"].map(title => (
          <button key={title} type="button" className="w-28 text-left" aria-label={title} aria-haspopup="dialog" onClick={() => setSelected(title)}>
            <BookCover title={title} slug={title.toLowerCase()} />
          </button>
        ))}
      </div>
      {selected && (
        <Sheet title={selected} label={selected} close={() => setSelected("")}>
          <div className="mx-auto w-48"><BookCover title={selected} slug={selected.toLowerCase()} /></div>
          <p>Use a space’s slug to give it the same cover throughout the library. An uploaded image replaces the artwork.</p>
        </Sheet>
      )}
    </Section>
  );
}
