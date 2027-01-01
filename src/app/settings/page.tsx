"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, IndexList, IndexRow, LoadingState, Page, PageHeader, Section } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { config, type WikiSkin } from "@/lib/config";
import { DEFAULT_PREFERENCES, type UserPreferences } from "@/lib/preferences";
import { SKINS, SKIN_COOKIE, SKIN_LABELS, applySkin } from "@/lib/skin";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.settings];

type SkinChoice = UserPreferences["skin"];

const SKIN_OPTIONS: { value: SkinChoice; name: string; description: string }[] = [
  {
    value: "",
    name: `site default (${SKIN_LABELS[config.wikiSkin].name})`,
    description: "follow whichever skin this site is configured to use",
  },
  ...SKINS.map((skin: WikiSkin) => ({ value: skin, ...SKIN_LABELS[skin] })),
];

/** Apply a skin choice to the live document; "" clears the cookie and restores the site default. */
function applySkinChoice(skin: SkinChoice) {
  if (skin) {
    applySkin(skin);
    return;
  }
  document.cookie = `${SKIN_COOKIE}=; path=/; max-age=0; samesite=lax`;
  document.documentElement.setAttribute("data-skin", config.wikiSkin);
}

export default function SettingsPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authenticated, setAuthenticated] = useState(true);

  useEffect(() => {
    async function fetchPrefs() {
      try {
        const res = await fetch("/api/preferences");
        if (res.status === 401) {
          setAuthenticated(false);
          router.push("/admin");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setPrefs(data);
        }
      } catch {
        addToast("failed to load preferences", "error");
      } finally {
        setLoading(false);
      }
    }

    fetchPrefs();
  }, [router, addToast]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });

      if (res.ok) {
        const updated = await res.json();
        setPrefs(updated);
        addToast("settings saved", "success");
      } else {
        const err = await res.json().catch(() => ({ error: "unknown error" }));
        addToast(err.error || "failed to save settings", "error");
      }
    } catch {
      addToast("failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  }

  function selectSkin(skin: SkinChoice) {
    setPrefs((p) => ({ ...p, skin }));
    applySkinChoice(skin);
    // Re-render server chrome (sidebar, viewport color) with the new skin
    router.refresh();
  }

  function handleReset() {
    setPrefs({ ...DEFAULT_PREFERENCES });
    applySkinChoice(DEFAULT_PREFERENCES.skin);
    router.refresh();
  }

  if (!authenticated) {
    return null;
  }

  return (
    <Page trail={TRAIL} width="narrow">
      <PageHeader title="settings" />
      {loading ? (
        <LoadingState label="loading settings…" />
      ) : (
        <>
          <Section title="appearance">
            <fieldset className="min-w-0">
              <legend className="ui-sr-only">skin</legend>
              <div className="skin-options">
                {SKIN_OPTIONS.map((option) => (
                  <label key={option.value || "default"} className="skin-option text-[13px]">
                    <input
                      type="radio"
                      name="skin"
                      value={option.value}
                      checked={prefs.skin === option.value}
                      onChange={() => selectSkin(option.value)}
                      className="accent-accent"
                    />
                    <span className="skin-option-body">
                      <span className="skin-preview" data-preview={option.value || config.wikiSkin} aria-hidden="true">
                        <i /><span>Field notes<br />A place for ideas.</span>
                      </span>
                      <span>
                        <span className="block font-medium text-heading">{option.name}</span>
                        <span className="block text-muted">{option.description}</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button onClick={handleSave} disabled={saving} variant="primary">
                {saving ? "saving…" : "save settings"}
              </Button>
              <Button onClick={handleReset}>reset to defaults</Button>
            </div>
          </Section>
          <Section title="account">
            <IndexList>
              <IndexRow href="/settings/sessions" title="sessions" detail="review signed-in devices and revoke old sessions" />
              <IndexRow href="/settings/tokens" title="api tokens" detail="manage access for scripts and apps that use your account" />
            </IndexList>
          </Section>
        </>
      )}
    </Page>
  );
}
