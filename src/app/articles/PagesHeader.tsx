"use client";

import { useState, type ReactNode } from "react";
import Form from "next/form";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { useSkin } from "@/components/SkinContext";
import { Button, LinkButton, PageHeader, Sheet } from "@/components/ui";

export default function PagesHeader({ admin, filters, children }: {
  admin: boolean;
  filters: string[];
  children: ReactNode;
}) {
  const folio = useSkin() === "folio";
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const form = (
    <Form action="/articles" className="ui-filter-form" role="search" aria-label="filter pages" onSubmit={close}>
      {children}
      <div className="flex items-center gap-3">
        <Button type="submit" variant={folio ? "primary" : "default"}>Apply filters</Button>
        {filters.length > 0 && <Link href="/articles" onClick={close}>Clear</Link>}
      </div>
    </Form>
  );

  return (
    <>
      <PageHeader
        className="pages-heading"
        title="all pages"
        description={folio && filters.join(" · ")}
        actions={(folio || admin) && <>
          {folio && (
            <Button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
              <SlidersHorizontal size={16} aria-hidden /> Filters
            </Button>
          )}
          {admin && <>
            <LinkButton href="/recent-changes">Inbox</LinkButton>
            <LinkButton href="/articles/new" variant="primary">New page</LinkButton>
          </>}
        </>}
      />
      {folio ? open && <Sheet title="Filter pages" label="Page filters" close={close}>{form}</Sheet> : form}
    </>
  );
}
