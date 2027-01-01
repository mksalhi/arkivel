"use client";

import { LogIn, LogOut, Settings, Shield, UserPlus, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useAdmin } from "@/components/AdminContext";
import { Dropdown, DropdownItem, DropdownLink, IconButton } from "@/components/ui";

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const { user, registrationOpen } = useAccount();
  const isAdmin = useAdmin();
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  const initials = (user?.displayName || user?.username)?.slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <IconButton
        ref={trigger}
        label="user menu"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {initials ? (
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-heading text-surface text-[9px] font-bold leading-none">
            {initials}
          </span>
        ) : (
          <UserRound size={16} aria-hidden />
        )}
      </IconButton>

      {open && (
        <Dropdown className="account-menu w-56">
          {user ? (
            <>
              <DropdownLink href={`/users/${encodeURIComponent(user.username)}`} onClick={() => setOpen(false)}>
                <UserRound size={18} aria-hidden />
                <span className="grid min-w-0">
                  <strong className="truncate text-heading">{user.displayName || user.username}</strong>
                  <span className="truncate text-sm text-muted">@{user.username} · {user.role}</span>
                </span>
              </DropdownLink>
              <DropdownLink href="/settings" onClick={() => setOpen(false)}>
                <Settings size={18} aria-hidden /> Settings
              </DropdownLink>
              {isAdmin && (
                <DropdownLink href="/admin" onClick={() => setOpen(false)}>
                  <Shield size={18} aria-hidden /> Admin panel
                </DropdownLink>
              )}
              <DropdownItem onClick={handleLogout}>
                <LogOut size={18} aria-hidden /> Log out
              </DropdownItem>
            </>
          ) : (
            <>
              <DropdownLink href="/login" onClick={() => setOpen(false)}>
                <LogIn size={18} aria-hidden /> Log in
              </DropdownLink>
              {registrationOpen && (
                <DropdownLink href="/register" onClick={() => setOpen(false)}>
                  <UserPlus size={18} aria-hidden /> Register
                </DropdownLink>
              )}
            </>
          )}
        </Dropdown>
      )}
    </div>
  );
}
