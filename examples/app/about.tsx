import Link from "next/link";
import { BookOpen } from "lucide-react";
import { preset } from "@/presets";
import { EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";

export default function About() {
  const description = "This example is open for reading. Sign-in, imports and editing are turned off.";
  const links = <>
    <a href="https://arkivel.com/#examples">All examples</a>
    <a href="https://arkivel.com/docs/#installation">Run Arkivel yourself</a>
  </>;
  if (preset.shell === "media") return (
    <section className="mx-auto max-w-xl space-y-4 pt-12 [&_a]:underline">
      <h1 className="text-2xl font-semibold">Read-only library</h1>
      <p>{description}</p>
      <p className="flex flex-wrap gap-4"><Link href="/">Back to the demo</Link>{links}</p>
    </section>
  );
  return (
    <Page width="narrow" trail={[{ label: preset.name, href: "/" }, { label: "About" }]} footer={links}>
      <PageHeader title="Read-only example" />
      <EmptyState
        icon={<BookOpen />}
        title={preset.name}
        description={description}
        actions={<LinkButton href="/" variant="primary">Back to the demo</LinkButton>}
      />
    </Page>
  );
}
