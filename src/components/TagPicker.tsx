"use client";

import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { Button, Input } from "@/components/ui";

type Tag = { id: string; name: string };

type Props = {
  selectedTagIds: string[];
  onChange: (ids: string[]) => void;
};

export default function TagPicker({ selectedTagIds, onChange }: Props) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [newTag, setNewTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/tags")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setTags)
      .catch(() => setError("could not load tags. refresh the page to try again."));
  }, []);

  async function createTag() {
    const name = newTag.trim();
    if (!name) {
      setError("enter a tag name first.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error();
      const tag: Tag = await res.json();
      setTags((current) => current.some((other) => other.id === tag.id) ? current : [...current, tag]);
      if (!selectedTagIds.includes(tag.id)) onChange([...selectedTagIds, tag.id]);
      setNewTag("");
    } catch {
      setError("could not add this tag. try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tag-picker">
      {tags.length > 0 && <div className="flex flex-wrap gap-1.5">
        {tags.map(({ id, name }) => {
          const selected = selectedTagIds.includes(id);
          return (
            <Button
              key={id}
              disabled={saving}
              aria-pressed={selected}
              onClick={() => onChange(selected ? selectedTagIds.filter((tag) => tag !== id) : [...selectedTagIds, id])}
            >
              {selected && <Check size={14} aria-hidden="true" />}
              {name}
            </Button>
          );
        })}
      </div>}
      <div className="flex gap-2">
        <Input
          aria-label="new tag name"
          aria-describedby={error ? "tag-error" : undefined}
          value={newTag}
          readOnly={saving}
          placeholder="new tag…"
          onChange={(event) => setNewTag(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (!saving) createTag();
          }}
        />
        <Button disabled={saving} onClick={createTag}>{saving ? "adding…" : "add"}</Button>
      </div>
      {error && <p className="ui-field-error" id="tag-error" role="alert">{error}</p>}
    </div>
  );
}
