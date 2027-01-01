"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthFormShell } from "@/components/AuthFormShell";
import { BookOpen } from "lucide-react";
import { Field, Input, LinkButton, LoadingState, Page, PageHeader } from "@/components/ui";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/auth/check").then(r => r.json()).then(data => setRegistrationOpen(data.registrationOpen === true)).catch(() => setRegistrationOpen(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        const loginRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });

        if (loginRes.ok) {
          router.push("/");
          router.refresh();
        } else {
          router.push("/login");
        }
      } else {
        setError(data.error || "unable to create the account. check the details and try again.");
      }
    } catch {
      setError("network error. please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (registrationOpen !== true) return (
    <Page className="account-page" width="narrow">
      <PageHeader title="register" kicker={<BookOpen aria-hidden />} />
      {registrationOpen === null ? <LoadingState label="Checking registration…" /> : (
        <>
          <p>Registration is closed. Contact your administrator for an account.</p>
          <LinkButton href="/login" variant="primary">log in</LinkButton>
        </>
      )}
    </Page>
  );

  return (
    <AuthFormShell
      mode="register"
      onSubmit={handleSubmit}
      error={error}
      loading={loading}
      submitLabel="create account"
      loadingLabel="creating account…"
      alternateText="already have an account?"
      alternateHref="/login"
      alternateLabel="log in"
    >
      <Field htmlFor="register-username" label="username" hint="Use 3–30 letters, numbers or underscores.">
        <Input
          id="register-username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          aria-describedby="register-username-hint"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          minLength={3}
          maxLength={30}
          pattern="[a-zA-Z0-9_]+"
        />
      </Field>

      <Field htmlFor="register-email" label="email">
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </Field>

      <Field htmlFor="register-password" label="password" hint="Use at least 12 characters.">
        <Input
          id="register-password"
          aria-describedby="register-password-hint"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={12}
        />
      </Field>

      <Field htmlFor="register-confirm-password" label="confirm password">
        <Input
          id="register-confirm-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={error === "passwords do not match" || undefined}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={12}
        />
      </Field>
    </AuthFormShell>
  );
}
