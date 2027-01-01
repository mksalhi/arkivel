"use client";

import { CircleAlert } from "lucide-react";
import { useEffect } from "react";
import { Button, EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page width="narrow" trail={[TRAIL_ROOTS.library, { label: "error" }]}>
      <PageHeader title="something went wrong" />
      <EmptyState
        icon={<CircleAlert />}
        title="This page couldn’t load."
        description={<>
          Try again or return to the library.
          {error.digest && <> If this keeps happening, share reference <code className="ui-inline-code">{error.digest}</code> with your administrator.</>}
        </>}
        actions={
          <>
            <Button variant="primary" onClick={reset}>
              Try again
            </Button>
            <LinkButton href="/">Open library</LinkButton>
          </>
        }
      />
    </Page>
  );
}
