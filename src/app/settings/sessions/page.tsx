"use client";

import { useLoggedIn } from "@/components/AdminContext";
import { useEffect, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { SignInPage } from "@/components/SignInPage";
import { Button, Chip, EmptyState, IndexList, IndexRow, LoadingState, Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.settings, { label: "sessions" }];

type SessionInfo = {
  id: string;
  current: boolean;
  createdAt: string;
  expiresAt: string;
  userAgent: string | null;
  ipAddress: string | null;
};

function parseUA(ua: string | null): string {
  if (!ua) return "unknown device";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS device";
  if (/Android/i.test(ua)) return "Android device";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Macintosh/i.test(ua)) return "Mac";
  if (/Linux/i.test(ua)) return "Linux";
  return ua.slice(0, 60);
}

export default function SessionsPage() {
  return useLoggedIn() ? <Sessions /> : <SignInPage trail={TRAIL} />;
}

function Sessions() {
  const [sessions, setSessions] = useState<SessionInfo[] | null>(null);
  const [error, setError] = useState("");
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    fetch("/api/sessions")
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((devices: SessionInfo[]) => setSessions(devices.sort((a, b) => Number(b.current) - Number(a.current))))
      .catch(() => setError("could not load sessions. check your connection and try again."));
  }, []);

  async function revoke(devices: SessionInfo[]) {
    setError("");
    setRevoking(true);
    try {
      for (const { id } of devices) {
        const response = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
        if (!response.ok && response.status !== 404) throw new Error();
        setSessions((items) => items && items.filter((item) => item.id !== id));
      }
    } catch {
      setError("could not revoke the session. try again.");
    } finally {
      setRevoking(false);
    }
  }

  return (
    <Page width="narrow" trail={TRAIL}>
      <PageHeader title="sessions" description="Revoke access for devices you don’t recognize or no longer use." />
      {error && <p className="ui-field-error" role="alert">{error}</p>}
      {!sessions ? (
        !error && <LoadingState />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="no active sessions"
          description="devices that log in to your account will be listed here."
        />
      ) : (
        <IndexList aria-label="active sessions">
          {sessions.map((session) => (
            <IndexRow
              key={session.id}
              icon={/iPhone|iPad|iPod|Android/i.test(session.userAgent ?? "") ? <Smartphone size={19} /> : <Monitor size={19} />}
              title={parseUA(session.userAgent)}
              detail={
                <>
                  {session.ipAddress && `${session.ipAddress} · `}
                  Signed in {new Date(session.createdAt).toLocaleDateString()} · Expires {new Date(session.expiresAt).toLocaleDateString()}
                </>
              }
              meta={session.current ? <Chip>current</Chip> : (
                <Button
                  aria-label={`revoke ${parseUA(session.userAgent)} session`}
                  onClick={() => revoke([session])}
                  disabled={revoking}
                >
                  revoke
                </Button>
              )}
            />
          ))}
        </IndexList>
      )}
      {sessions && sessions.length > 1 && sessions.some((session) => session.current) && (
        <Button
          variant="danger"
          disabled={revoking}
          className="justify-self-start"
          onClick={() => {
            if (confirm("revoke all other sessions? you will need to log in again on those devices.")) {
              revoke(sessions.filter((session) => !session.current));
            }
          }}
        >
          revoke all other sessions
        </Button>
      )}
    </Page>
  );
}

export const dynamic = "force-dynamic";
