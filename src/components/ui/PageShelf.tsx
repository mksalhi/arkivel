"use client";

import { LayoutGrid, List } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useSkin } from "@/components/SkinContext";
import { IconButton } from "./controls";
import { IndexList, Section } from "./page";

export default function PageShelf({ title, label, actions, children }: {
  title: ReactNode;
  label: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const folio = useSkin() === "folio";
  const [grid, setGrid] = useState(true);
  const layout = grid ? "shelf-grid" : "shelf-list";

  return (
    <Section
      className={folio ? layout : undefined}
      title={title}
      actions={folio ? <>
        <div role="group" className="library-switch" aria-label="Page layout">
          <IconButton label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}><LayoutGrid aria-hidden /></IconButton>
          <IconButton label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}><List aria-hidden /></IconButton>
        </div>
        {actions}
      </> : actions}
    >
      <IndexList ordered aria-label={label}>{children}</IndexList>
    </Section>
  );
}
