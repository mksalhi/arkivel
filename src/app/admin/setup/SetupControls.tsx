"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useToast } from "@/components/Toast";
import { Button, Notice, Section, ToggleSwitch } from "@/components/ui";
import { plural } from "@/lib/utils";
import { MODULES } from "@/modules/registry";
import type { Preview } from "@/presets/preview";
import type { Setup } from "@/presets/setup";

function summary(plan: Preview) {
  if (plan.conflicts.length) return <span className="text-danger">conflict</span>;
  if (plan.create.length) return plural(plan.create.length, "new collection", "new collections");
  if (plan.add.length) return plural(plan.add.length, "new module", "new modules");
  return "ready";
}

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
      <form className="setup-preview grid justify-items-start gap-3 pb-3 text-sm" onSubmit={(event) => {
        event.preventDefault();
        save("POST", { preview: plan, samples: new FormData(event.currentTarget).has("samples") });
      }}>
        <dl className="grid gap-1 sm:grid-cols-[auto_1fr] sm:gap-x-5">
          {plan.reuse.length > 0 && (
            <>
              <dt className="text-muted">keep collections</dt>
              <dd className="flex flex-wrap gap-x-3">
                {plan.reuse.map((slug) => modules.enabled.includes("collections")
                  ? <Link key={slug} className="underline" href={`/collections/${slug}`}>{slug}</Link>
                  : <span key={slug}>{slug}</span>)}
              </dd>
            </>
          )}
          {plan.create.length > 0 && (
            <>
              <dt className="text-muted">create collections</dt>
              <dd>{plan.create.join(", ")}</dd>
            </>
          )}
          {plan.add.length > 0 && (
            <>
              <dt className="text-muted">enable modules</dt>
              <dd>{plan.add.join(", ")}</dd>
            </>
          )}
        </dl>
        {plan.pinsDefaults && <p className="text-muted">this saves a custom module selection. reset to defaults to follow deployment settings again.</p>}
        {plan.samples.length > 0 && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2">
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
    <div aria-busy={busy} className="grid min-w-0 gap-6">
      {current && <Section title={current.name}>{preview(current)}</Section>}
      <Section title="add from another preset">
        <p className="text-muted">Choose a preset to review what it adds. Your home page and existing modules stay in place.</p>
        <div className="setup-options">
          {others.map((plan) => (
            <details key={plan.id} className="setup-choice border-t border-border">
              <summary className="cursor-pointer py-3 text-sm font-medium text-heading">
                <span>{plan.name}</span>
                <span className="ms-3 font-normal text-muted">{summary(plan)}</span>
              </summary>
              {preview(plan)}
            </details>
          ))}
        </div>
      </Section>
      <details className="setup-options setup-choice border-t border-border">
        <summary className="cursor-pointer py-3 text-sm font-medium text-heading">
          modules · {modules.enabled.length} of {MODULES.length} enabled
        </summary>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-muted">{modules.override ? "custom selection" : "using deployment defaults"}</span>
          <Button disabled={busy || !modules.override} onClick={() => save("DELETE")}>reset to defaults</Button>
        </div>
        {MODULES.map(({ id, name, description }) => {
          const required = modules.required.includes(id);
          return (
            <div key={id} className="setup-module flex items-center justify-between gap-5 border-t border-border py-3">
              <div>
                <div className="text-sm font-medium text-heading">{name}{required && ` · required by ${setup.preset}`}</div>
                <p id={`module-${id}`} className="text-sm text-muted">{description}</p>
              </div>
              <ToggleSwitch aria-label={name} aria-describedby={`module-${id}`} checked={modules.enabled.includes(id)} disabled={busy || required}
                onClick={() => save("PUT", { enabled: modules.requested.includes(id)
                  ? modules.requested.filter((value) => value !== id) : [...modules.requested, id] })} />
            </div>
          );
        })}
      </details>
    </div>
  );
}
