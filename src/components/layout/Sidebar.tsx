"use client";

import { clsx } from "clsx";
import { ChevronRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { useAdmin, useLoggedIn } from "@/components/AdminContext";
import SkinPicker from "@/components/ui/SkinPicker";
import BrandMark from "@/components/brand/BrandMark";
import DocumentationNavigation from "@/components/documentation/DocumentationNavigation";
import { FolderIcon, NavIcon, SearchIcon } from "@/components/icons";
import ThemeToggle from "@/components/ThemeToggle";
import { openCommandPalette, SearchShortcut } from "@/components/layout/CommandPalette";
import UserMenu from "@/components/layout/UserMenu";
import { config } from "@/lib/config";
import type { DocumentationIndex } from "@/documentation";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { generateSlug, plural } from "@/lib/utils";
import { useScrollLock } from "@/lib/useScrollLock";
import { useEnabledModules } from "@/modules/client";
import { composeNav } from "@/modules/navigation";
import type { NavEntry } from "@/modules/types";

export type SidebarCollection = { id: string; name: string; slug: string; categoryId: string | null };

type Category = {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
};

const DESKTOP_QUERY = "(min-width: 1024px)";

function safePathSegment(value: string | null | undefined, fallback: string, id: string): string {
  const raw = (value?.trim() || generateSlug(fallback) || id).replace(/^\/+|\/+$/g, "");
  return encodeURIComponent(raw);
}

function categoryPath(category: Category): string {
  return `/categories/${safePathSegment(category.slug, category.name, category.id)}`;
}

function isPathActive(pathname: string, href: string): boolean {
  try {
    const current = decodeURIComponent(pathname);
    const target = decodeURIComponent(href);
    return current === target || current.startsWith(`${target}/`);
  } catch {
    return pathname === href || pathname.startsWith(`${href}/`);
  }
}

/** Whether a nav row is the current page; "all pages" also covers article pages but not the editor. */
function isNavActive(pathname: string, href: string): boolean {
  if (href === "/collections") return pathname === href;
  if (href === "/articles") {
    return pathname === "/articles" || (pathname.startsWith("/articles/") && pathname !== "/articles/new");
  }
  return isPathActive(pathname, href);
}

const subscribeToNothing = () => () => {};

function subscribeToDesktop(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const isDesktopViewport = () =>
  typeof window.matchMedia === "function" && window.matchMedia(DESKTOP_QUERY).matches;

// Start with the server default. Storage may be blocked or unavailable.
function usePersistedToggle(key: string, initial: boolean): [boolean, () => void] {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initial;
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initial : stored === "1";
    } catch {
      return initial;
    }
  });
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false);

  const toggle = useCallback(() => {
    setValue(!value);
    try {
      localStorage.setItem(key, value ? "0" : "1");
    } catch {
      // Keep the in-memory preference.
    }
  }, [key, value]);

  return [hydrated ? value : initial, toggle];
}

export type NavigationProps = {
  brandName: string;
  categories: Category[];
  collections?: SidebarCollection[];
  articleCount?: number;
  documentation?: DocumentationIndex;
  logoMark: string;
};

export default function Sidebar({
  brandName,
  categories,
  collections = [],
  articleCount = 0,
  documentation,
  logoMark,
}: NavigationProps) {
  const pathname = usePathname();
  const loggedIn = useLoggedIn();
  const admin = useAdmin();
  const enabledModules = useEnabledModules();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const asideRef = useRef<HTMLElement>(null);
  const isDesktop = useSyncExternalStore(subscribeToDesktop, isDesktopViewport, () => false);

  // Navigating from the palette bypasses the link onClick handlers, so close
  // the drawer whenever the route changes (adjusting state during render).
  if (pathname !== lastPathname || (mobileOpen && isDesktop)) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  useScrollLock(mobileOpen);
  useFocusTrap(asideRef, mobileOpen);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const close = () => setMobileOpen(false);

  // Navigation composes from the core list plus the enabled modules' entries,
  // filtered by what the reader may see (member / admin rows).
  const auth = { admin, loggedIn };
  const topEntries = composeNav("top", enabledModules, auth);
  const libraryEntries = composeNav("library", enabledModules, auth);
  const spaceEntries = composeNav("spaces", enabledModules, auth);
  const footerEntries = composeNav("footer", enabledModules, auth);
  const currentDoc = documentation?.pages.find(page => pathname === `/articles/${encodeURIComponent(page.slug)}`);

  const renderEntry = (entry: NavEntry) => (
    <SidebarLink
      key={entry.href}
      href={entry.href}
      active={!currentDoc && isNavActive(pathname, entry.href)}
      onClick={close}
      icon={<NavIcon name={entry.icon} />}
    >
      {entry.label}
    </SidebarLink>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        aria-expanded={mobileOpen}
        aria-controls="wiki-navigation"
        className="wiki-main-menu-button"
      >
        <Menu size={18} aria-hidden />
      </button>

      {mobileOpen && (
        <div className="wiki-sidebar-backdrop" aria-hidden="true" onClick={close} />
      )}

      <aside
        ref={asideRef}
        id="wiki-navigation"
        className={clsx("wiki-sidebar", mobileOpen && "wiki-sidebar-open")}
        aria-label="Wiki navigation"
        // As a mobile drawer this covers the page, so it becomes a modal dialog.
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
      >
        {mobileOpen && (
          <button type="button" className="wiki-sidebar-close" aria-label="Close navigation" onClick={close}>
            <X size={18} aria-hidden />
          </button>
        )}
        <Link
          href="/"
          className="wiki-sidebar-brand"
          aria-label={`${brandName} home`}
          aria-current={pathname === "/" ? "page" : undefined}
          title={`${brandName} · ${plural(articleCount, "page", "pages")} · v${config.version}`}
          onClick={close}
        >
          <BrandMark className="wiki-sidebar-brand-mark" imageSize={42} logoMark={logoMark} priority />
          <span className="wiki-sidebar-brand-name">{brandName}</span>
        </Link>

        <nav
          className="wiki-sidebar-navigation"
          aria-label="Workspace"
          tabIndex={mobileOpen ? 0 : undefined}
        >
          <div className="wiki-sidebar-section-links wiki-sidebar-top-group">
            <button
              type="button"
              className="wiki-sidebar-link wiki-sidebar-search-trigger"
              aria-label={`Search ${brandName}`}
              aria-keyshortcuts="Meta+K Control+K"
              onClick={openCommandPalette}
            >
              <span className="wiki-sidebar-link-icon">
                <SearchIcon />
              </span>
              <span className="wiki-sidebar-link-label">search</span>
              <SearchShortcut />
            </button>
            {topEntries.map(renderEntry)}
          </div>

          {documentation && <DocumentationNavigation index={documentation} current={currentDoc} onNavigate={close} />}

          <SidebarSection title="library">
            {libraryEntries.map(renderEntry)}
          </SidebarSection>

          <SidebarSection title="spaces">
            {spaceEntries.map(renderEntry)}
            {categories.length > 0 ? (
              categories.map((category) => (
                <SidebarCategory
                  key={category.id}
                  category={category}
                  collections={collections}
                  pathname={pathname}
                  onNavigate={close}
                />
              ))
            ) : (
              <p className="wiki-sidebar-empty">no spaces yet</p>
            )}
            {collections
                .filter((collection) => collection.categoryId === null)
                .map((collection) => (
                  <SidebarCollectionRow
                    key={collection.id}
                    collection={collection}
                    pathname={pathname}
                    onNavigate={close}
                  />
                ))}
          </SidebarSection>
        </nav>

        <div className="wiki-sidebar-footer">
          {footerEntries.map(renderEntry)}
          <div className="wiki-sidebar-footer-row">
            <SkinPicker />
            <div className="wiki-sidebar-footer-actions">
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const id = `sidebar-${title}`;
  return (
    <section className="wiki-sidebar-section" aria-labelledby={id}>
      <div className="wiki-sidebar-section-header">
        <h2 id={id} className="wiki-sidebar-section-title">
          {title}
        </h2>
      </div>
      {children != null && <div className="wiki-sidebar-section-links">{children}</div>}
    </section>
  );
}

function rowDepth(depth: number): CSSProperties & { "--depth": number } {
  return { "--depth": depth };
}

/** A collection row inside the spaces tree, aligned with the category rows. */
function SidebarCollectionRow({
  collection,
  pathname,
  onNavigate,
  depth = 0,
}: {
  collection: SidebarCollection;
  pathname: string;
  onNavigate: () => void;
  depth?: number;
}) {
  const href = `/collections/${encodeURIComponent(collection.slug)}`;
  const active = isPathActive(pathname, href);
  return (
    <div
      className={clsx("wiki-sidebar-row", active && "wiki-sidebar-row-active")}
      style={rowDepth(depth)}
    >
      <span className="wiki-sidebar-chevron-spacer" aria-hidden="true" />
      <SidebarLink href={href} active={active} onClick={onNavigate} icon={<NavIcon name="table" />}>
        {collection.name}
      </SidebarLink>
    </div>
  );
}

function SidebarCategory({
  category,
  collections = [],
  pathname,
  onNavigate,
  depth = 0,
}: {
  category: Category;
  collections?: SidebarCollection[];
  pathname: string;
  onNavigate: () => void;
  depth?: number;
}) {
  const href = categoryPath(category);
  const children = category.children ?? [];
  const ownCollections = collections.filter((collection) => collection.categoryId === category.id);
  const hasChildren = children.length > 0 || ownCollections.length > 0;
  const [open, toggle] = usePersistedToggle(`sidebar:open:${category.id}`, depth === 0);
  const childrenId = `sidebar-space-${category.id}-children`;
  const active = isPathActive(pathname, href);

  return (
    <div className="wiki-sidebar-category">
      <div
        className={clsx("wiki-sidebar-row", active && "wiki-sidebar-row-active")}
        style={rowDepth(depth)}
      >
        {hasChildren ? (
          <button
            type="button"
            className={clsx("wiki-sidebar-chevron", open && "wiki-sidebar-chevron-open")}
            aria-expanded={open}
            aria-controls={open ? childrenId : undefined}
            aria-label={`${open ? "collapse" : "expand"} ${category.name}`}
            onClick={toggle}
          >
            <ChevronRight size={14} aria-hidden />
          </button>
        ) : (
          <span className="wiki-sidebar-chevron-spacer" aria-hidden="true" />
        )}
        <SidebarLink href={href} active={active} onClick={onNavigate} icon={<FolderIcon />}>
          {category.name}
        </SidebarLink>
      </div>
      {hasChildren && open && (
        <div id={childrenId} className="wiki-sidebar-category-children">
          {children.map((child) => (
            <SidebarCategory
              key={child.id}
              category={child}
              collections={collections}
              pathname={pathname}
              onNavigate={onNavigate}
              depth={depth + 1}
            />
          ))}
          {ownCollections.map((collection) => (
            <SidebarCollectionRow
              key={collection.id}
              collection={collection}
              pathname={pathname}
              onNavigate={onNavigate}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SidebarLink({
  href,
  active,
  onClick,
  children,
  icon,
}: {
  href: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={clsx("wiki-sidebar-link", active && "wiki-sidebar-link-active")}
      title={typeof children === "string" ? children : undefined}
    >
      {icon && <span className="wiki-sidebar-link-icon">{icon}</span>}
      <span className="wiki-sidebar-link-label">{children}</span>
    </Link>
  );
}
