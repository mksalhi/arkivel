"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useToast } from "@/components/Toast";
import { Button, Notice, Section, ToggleSwitch } from "@/components/ui";
import { MODULES } from "@/modules/registry";
import type { Preview } from "@/presets/preview";
import type { Setup } from "@/presets/setup";

export default function SetupControls({ setup }: { setup: Setup }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const { addToast } = useToast();
  const { modules } = setup;
  const previews = setup.previews.filter((plan) => plan.id !== "wiki");
  const current = previews.find((plan) => plan.id === setup.preset);
  const others = previews.filter((plan) => plan !== current);

  function save(method: "POST" | "PUT" | "DELETE", data?: unknown) {
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/setup", {
          method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
        });
        if (response.ok) {
          addToast(method === "DELETE" ? "restored default modules." : "setup saved.", "success");
        } else {
          const result = await response.json();
          addToast(result.error || "could not update setup.", "error");
        }
        router.refresh();
      } catch {
        addToast("could not update setup. refresh to check the current settings.", "error");
      }
    });
  }

  function preview(plan: Preview) {
    if (plan.conflicts.length) return (
      <Notice>these collections have incompatible fields or links: {plan.conflicts.join(", ")}. review them before continuing.</Notice>
    );
    const ready = !plan.create.length && !plan.add.length;
    return (
      <form className="space-y-2 pb-3 text-[13px]" onSubmit={(event) => {
        event.preventDefault();
        save("POST", { preview: plan, samples: new FormData(event.currentTarget).has("samples") });
      }}>
        {plan.reuse.length > 0 && <p>existing collections · {plan.reuse.map((slug, i) => (
          <span key={slug}>{i > 0 && ", "}{modules.enabled.includes("collections")
            ? <Link className="underline" href={`/collections/${slug}`}>{slug}</Link> : slug}</span>
        ))}</p>}
        {plan.create.length > 0 && <p>create collections · {plan.create.join(", ")}</p>}
        {plan.add.length > 0 && <p>enable modules · {plan.add.join(", ")}</p>}
        {plan.pinsDefaults && <p className="text-muted">this saves a custom module selection. reset to defaults to follow deployment settings again.</p>}
        {plan.samples.length > 0 && (
          <label className="flex items-center gap-2">
            <input type="checkbox" name="samples" disabled={busy} />
            include examples in {plan.samples.join(", ")}
          </label>
        )}
        {!ready && <Button variant="primary" type="submit" disabled={busy}>
          {plan === current ? "finish setup" : `add ${plan.name}`}
        </Button>}
      </form>
    );
  }

  return (
    <div aria-busy={busy}>
      {current && <Section title={current.name}>{preview(current)}</Section>}
      <Section title="add from another preset">
        <p className="mb-3 text-[13px] text-muted">add collections without changing your home page or disabling any modules.</p>
        {others.map((plan) => (
          <details key={plan.id} className="border-t border-border">
            <summary className="cursor-pointer py-3 text-sm font-medium text-heading">
              <span>{plan.name}</span>
              {plan.conflicts.length > 0 ? <span className="float-right text-danger">conflict</span>
                : !plan.create.length && !plan.add.length && <span className="float-right font-normal text-muted">nothing to add</span>}
            </summary>
            {preview(plan)}
          </details>
        ))}
      </Section>
      <details className="mt-4 border-t border-border">
        <summary className="cursor-pointer py-3 text-sm font-medium text-heading">
          modules · {modules.enabled.length} of {MODULES.length} enabled
        </summary>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="text-muted">{modules.override ? "custom selection" : "using deployment defaults"}</span>
          <Button disabled={busy || !modules.override} onClick={() => save("DELETE")}>reset to defaults</Button>
        </div>
        {MODULES.map(({ id, name, description }) => {
          const required = modules.required.includes(id);
          return (
            <div key={id} className="flex items-center justify-between gap-5 border-t border-border py-3">
              <div>
                <div className="text-sm font-medium text-heading">{name}{required && ` · required by ${setup.preset}`}</div>
                <p className="text-[13px] text-muted">{description}</p>
              </div>
              <ToggleSwitch aria-label={name} checked={modules.enabled.includes(id)} disabled={busy || required}
                onClick={() => save("PUT", { enabled: modules.requested.includes(id)
                  ? modules.requested.filter((value) => value !== id) : [...modules.requested, id] })} />
            </div>
          );
        })}
      </details>
    </div>
  );
}
