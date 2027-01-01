"use client";

import { useAdmin } from "@/components/AdminContext";
import { useState, useEffect } from "react";
import { SignInPage } from "@/components/SignInPage";
import { EmptyState, IndexList, IndexRow, LoadingState, Page, PageHeader, Select } from "@/components/ui";
import { formatDate, plural } from "@/lib/utils";
import { TRAIL_ROOTS } from "@/lib/trail";

const TRAIL = [TRAIL_ROOTS.admin, { label: "users" }];

type User = {
  id: string;
  username: string;
  email: string;
  displayName: string | null;
  role: string;
  createdAt: string;
  _count: { articles: number; revisions: number };
};

const ROLES = ["viewer", "editor", "admin"] as const;

export default function AdminUsersPage() {
  return useAdmin() ? <AdminUsers /> : <SignInPage admin trail={TRAIL} />;
}

function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/users")
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setUsers)
      .catch(() => setError("could not load users. check your access and try again."))
      .finally(() => setLoading(false));
  }, []);

  async function changeRole(userId: string, role: string) {
    setSaving(userId);
    setError("");
    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      if (!response.ok) throw new Error();
      setUsers((users) => users.map((user) => user.id === userId ? { ...user, role } : user));
    } catch {
      setError("could not update the role. try again.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <Page trail={TRAIL} width="narrow">
      <PageHeader title="users" description="Open a member’s profile or change their role." />
      {error && <p className="ui-field-error" role="alert">{error}</p>}
      {loading ? <LoadingState /> : users.length ? (
        <IndexList aria-label="users">
          {users.map((user) => (
            <IndexRow
              key={user.id}
              href={`/users/${encodeURIComponent(user.username)}`}
              title={user.displayName && user.displayName !== user.username ? `${user.displayName} · @${user.username}` : user.username}
              detail={<>
                {user.email} · joined {formatDate(user.createdAt)}
                <br />
                {plural(user._count.articles, "page", "pages")} · {plural(user._count.revisions, "edit", "edits")}
              </>}
              meta={
                <Select
                  aria-label={`role for ${user.username}`}
                  value={user.role}
                  disabled={saving !== null}
                  onChange={(event) => changeRole(user.id, event.target.value)}
                >
                  {ROLES.map((role) => <option key={role}>{role}</option>)}
                </Select>
              }
            />
          ))}
        </IndexList>
      ) : !error && <EmptyState title="no users yet" />}
    </Page>
  );
}
