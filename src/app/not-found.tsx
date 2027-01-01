"use client";

import { BookOpen } from "lucide-react";
import { useAdmin } from "@/components/AdminContext";
import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default function NotFound() {
  const admin = useAdmin();
  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.library, { label: "not found" }]}>
      <PageHeader title="page not found" />
      <EmptyState
        icon={<BookOpen />}
        title="This link doesn’t lead to a page."
        description="Check the address or search for the page by name."
        actions={<>
          <LinkButton variant="primary" href="/search">Search pages</LinkButton>
          {admin && <LinkButton href="/articles/new">New page</LinkButton>}
        </>}
      />
    </Page>
  );
}
