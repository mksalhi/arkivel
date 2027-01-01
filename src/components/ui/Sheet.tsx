"use client";

import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { useRef, type ReactNode } from "react";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { useScrollLock } from "@/lib/useScrollLock";
import { IconButton } from "./controls";

export default function Sheet({ title, label, close, children }: {
  title: string;
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  useFocusTrap(panel, true);
  useScrollLock(true);

  return createPortal(
    <div className="ui-sheet-layer" onKeyDown={event => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    }}>
      <div className="ui-sheet-scrim" aria-hidden onClick={close} />
      <section ref={panel} role="dialog" aria-label={label} aria-modal="true" className="ui-sheet">
        <header>
          <h2>{title}</h2>
          <IconButton label={`Close ${label}`} onClick={close}><X size={20} aria-hidden /></IconButton>
        </header>
        <div className="ui-sheet-content">{children}</div>
      </section>
    </div>,
    document.body,
  );
}
