"use client";

import { KeyRound, MonitorSmartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { SignInPage } from "@/components/SignInPage";
import { Button, IndexList, IndexRow, LoadingState, Page, PageHeader, Section, SkinChoices } from "@/components/ui";
import { useLoggedIn } from "@/components/AdminContext";
import { useToast } from "@/components/Toast";
import { useChangeSkin } from "@/components/SkinContext";
import { config } from "@/lib/config";
import { DEFAULT_PREFERENCES, type UserPreferences } from "@/lib/preferences";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.settings];

export default function SettingsPage() {
  return useLoggedIn() ? <Settings /> : <SignInPage trail={TRAIL} />;
}

function Settings() {
  const changeSkin = useChangeSkin();
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchPrefs() {
      try {
        const res = await fetch("/api/preferences");
        if (!res.ok) throw new Error("Could not load settings");
        setPrefs(await res.json());
      } catch {
        addToast("failed to load preferences", "error");
      } finally {
        setLoading(false);
      }
    }

    fetchPrefs();
  }, [addToast]);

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
              <IndexRow icon={<MonitorSmartphone size={19} />} href="/settings/sessions" title="Sessions" detail="Review signed-in devices and revoke old sessions" />
              <IndexRow icon={<KeyRound size={19} />} href="/settings/tokens" title="API tokens" detail="Manage access for scripts and apps that use your account" />
            </IndexList>
          </Section>
        </>
      )}
    </Page>
  );
}
