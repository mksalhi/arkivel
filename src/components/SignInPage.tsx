"use client";

import { LockKeyhole } from "lucide-react";
import { usePathname } from "next/navigation";
import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import type { TrailItem } from "@/lib/trail";

export function SignInPage({ trail, admin = false }: {
  trail: TrailItem[];
  admin?: boolean;
}) {
  const pathname = usePathname();
  return (
    <Page trail={trail} width="narrow" footer={false}>
      <PageHeader title={trail.at(-1)?.label} />
      <EmptyState
        icon={<LockKeyhole />}
        title={admin ? "Administrator access required" : "Log in to continue"}
        description={admin ? "Use an administrator account to open this page." : "Log in to your account to view this page."}
        actions={<LinkButton href={`/login?next=${encodeURIComponent(pathname)}`} variant="primary">Log in</LinkButton>}
      />
    </Page>
  );
}
