import Link from "next/link";
import { preset } from "@/presets";
import { Page, PageHeader } from "@/components/ui";

export default function About() {
  const text = <>
    <p>This example is open for reading. Sign-in, imports and editing are turned off.</p>
    <p><Link href="/">Back to the demo</Link> · <a href="https://arkivel.com/#examples">All examples</a> · <a href="https://arkivel.com/docs/#installation">Run Arkivel yourself</a></p>
  </>;
  if (preset.shell === "media") return (
    <section className="mx-auto max-w-xl space-y-4 pt-12 [&_a]:underline">
      <h1 className="text-2xl font-semibold">Read-only library</h1>{text}
    </section>
  );
  return <Page width="narrow"><PageHeader title="read-only example" /><div className="prose">{text}</div></Page>;
}
