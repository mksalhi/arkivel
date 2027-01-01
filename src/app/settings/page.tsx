"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, IndexList, IndexRow, LoadingState, Page, PageHeader, Section, SkinChoices } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useChangeSkin } from "@/components/SkinContext";
import { config } from "@/lib/config";
import { DEFAULT_PREFERENCES, type UserPreferences } from "@/lib/preferences";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.settings];

export default function SettingsPage() {
  const router = useRouter();
  const changeSkin = useChangeSkin();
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

  function handleReset() {
    setPrefs({ ...DEFAULT_PREFERENCES });
    changeSkin(DEFAULT_PREFERENCES.skin);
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
            <p className="text-sm text-muted">Save a skin for your account. The navigation picker changes it for this browser only.</p>
            <SkinChoices
              value={prefs.skin}
              siteDefault={config.wikiSkin}
              onChange={skin => {
                setPrefs(previous => ({ ...previous, skin }));
                changeSkin(skin);
              }}
            />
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
