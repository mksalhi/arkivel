"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ModuleId } from "./types";

const EnabledModulesContext = createContext<readonly ModuleId[]>([]);

/** Fed by the root layout with the server-resolved enabled set. */
export function EnabledModulesProvider({ children, modules }: { children: ReactNode; modules: readonly ModuleId[] }) {
  return <EnabledModulesContext.Provider value={modules}>{children}</EnabledModulesContext.Provider>;
}

export function useEnabledModules(): readonly ModuleId[] {
  return useContext(EnabledModulesContext);
}

export function useModuleEnabled(id: ModuleId): boolean {
  return useEnabledModules().includes(id);
}
