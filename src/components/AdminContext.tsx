"use client";

import { createContext, useContext } from "react";
import type { SessionUser } from "@/lib/auth";

type AuthState = {
  user: Pick<SessionUser, "username" | "displayName" | "role"> | null;
  registrationOpen: boolean;
};

const AdminContext = createContext<AuthState>({ user: null, registrationOpen: false });

export function AdminProvider({ children, auth }: { children: React.ReactNode; auth: AuthState }) {
  return <AdminContext.Provider value={auth}>{children}</AdminContext.Provider>;
}

export function useAccount() {
  return useContext(AdminContext);
}

export function useAdmin() {
  return useAccount().user?.role === "admin";
}

export function useLoggedIn() {
  return Boolean(useAccount().user);
}
