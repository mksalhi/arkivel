"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/components/ui";
import { getTheme, toggleTheme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getTheme, () => "light") === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <IconButton
      onClick={toggleTheme}
      label="toggle theme"
      title={dark ? "switch to light mode" : "switch to dark mode"}
      aria-pressed={dark}
    >
      <Icon size={16} aria-hidden="true" />
    </IconButton>
  );
}
