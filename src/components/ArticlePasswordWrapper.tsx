"use client";

import { useState, useEffect, useCallback } from "react";
import { LockKeyhole } from "lucide-react";
import { Button, EmptyState, Field, Input } from "@/components/ui";

type Props = {
  articleId: string;
  hasPassword: boolean;
  children: React.ReactNode;
};

export default function ArticlePasswordWrapper({ articleId, hasPassword, children }: Props) {
  const [unlocked, setUnlocked] = useState(!hasPassword);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (hasPassword) {
      if (sessionStorage.getItem(`article_unlocked_${articleId}`) === "1") {
        setUnlocked(true);
      }
    }
    setHydrated(true);
  }, [articleId, hasPassword]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setChecking(true);
    setError("");
    try {
      const res = await fetch(`/api/articles/${articleId}/check-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        sessionStorage.setItem(`article_unlocked_${articleId}`, "1");
        setUnlocked(true);
      } else {
        setError("incorrect password. try again.");
        setPassword("");
      }
    } catch {
      setError("unable to verify the password. try again.");
    } finally {
      setChecking(false);
    }
  }, [articleId, password]);

  if (!hasPassword || unlocked) return <>{children}</>;

  if (!hydrated) return null;

  return (
    <EmptyState
      icon={<LockKeyhole size={24} />}
      title="password protected"
      description="enter the password to read this page."
    >
      <form onSubmit={handleSubmit} className="mx-auto mt-5 grid max-w-xs gap-3 text-start">
        <Field label="page password" htmlFor="article-password" error={error}>
          <Input
            id="article-password"
            type="password"
            autoComplete="off"
            autoFocus
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "article-password-error" : undefined}
          />
        </Field>
        <Button type="submit" variant="primary" disabled={checking}>
          {checking ? "checking…" : "unlock"}
        </Button>
      </form>
    </EmptyState>
  );
}
