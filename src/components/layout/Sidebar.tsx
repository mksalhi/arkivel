"use client";

import { clsx } from "clsx";
import { ChevronRight, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { useAdmin, useLoggedIn } from "@/components/AdminContext";
import { useSkin } from "@/components/SkinContext";
import BrandMark from "@/components/brand/BrandMark";
import DocumentationNavigation from "@/components/documentation/DocumentationNavigation";
import { FolderIcon, NavIcon, SearchIcon } from "@/components/icons";
import ThemeToggle from "@/components/ThemeToggle";
import CommandPalette, { isEditableTarget, openCommandPalette } from "@/components/layout/CommandPalette";
import UserMenu from "@/components/layout/UserMenu";
import { config } from "@/lib/config";
import type { DocumentationIndex } from "@/documentation";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { generateSlug } from "@/lib/utils";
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

/** localStorage key for the desktop collapse state (folio skin only). */
const COLLAPSED_STORAGE_KEY = "sidebar:collapsed";
const DESKTOP_QUERY = "(min-width: 1024px)";
const COLLAPSE_LABEL = "collapse sidebar";
const EXPAND_LABEL = "expand sidebar";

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
function isNavActive(pathname: string, href: string, collapsed: boolean): boolean {
  if (href === "/collections" && !collapsed) return pathname === href;
  if (href === "/articles") {
    return pathname === "/articles" || (pathname.startsWith("/articles/") && pathname !== "/articles/new");
  }
  return isPathActive(pathname, href);
}

const subscribeToNothing = () => () => {};
const isApplePlatform = () => /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent);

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

type Tooltip = { label: string; top: number; left: number };

/** Hover/focus handlers that show the collapsed-mode tooltip for one control. */
type TooltipHandlers = {
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: () => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: () => void;
};

export default function Sidebar({
  brandName,
  categories,
  collections = [],
  articleCount = 0,
  documentation,
  logoMark,
}: {
  brandName: string;
  categories: Category[];
  collections?: SidebarCollection[];
  articleCount?: number;
  documentation?: DocumentationIndex;
  logoMark: string;
}) {
  const pathname = usePathname();
  const loggedIn = useLoggedIn();
  const admin = useAdmin();
  const enabledModules = useEnabledModules();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const asideRef = useRef<HTMLElement>(null);
  // null on the server and during hydration, so the kbd hint never mismatches.
  const isMac = useSyncExternalStore(subscribeToNothing, isApplePlatform, () => null);
  // Collapse mode exists only in the folio skin at desktop widths; the mobile
  // drawer and the wiki skin always render the full tree.
  const isFolio = useSkin() === "folio";
  const isDesktop = useSyncExternalStore(subscribeToDesktop, isDesktopViewport, () => false);
  const [storedCollapsed, toggleCollapsed] = usePersistedToggle(COLLAPSED_STORAGE_KEY, false);
  const canCollapse = isFolio && isDesktop;
  const collapsed = canCollapse && storedCollapsed;

  // Navigating from the palette bypasses the link onClick handlers, so close
  // the drawer whenever the route changes (adjusting state during render).
  if (pathname !== lastPathname || (mobileOpen && isDesktop)) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setTooltip(null);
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

  const showTooltip = useCallback((element: HTMLElement, label: string) => {
    const rect = element.getBoundingClientRect();
    setTooltip({ label, top: rect.top + rect.height / 2, left: rect.right + 10 });
  }, []);
  const hideTooltip = useCallback(() => setTooltip(null), []);

  useEffect(() => {
    if (!canCollapse) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.key === "Escape") hideTooltip();
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "b") return;
      if (isEditableTarget(event.target)) return;
      event.preventDefault();
      hideTooltip();
      toggleCollapsed();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canCollapse, hideTooltip, toggleCollapsed]);

  const close = () => setMobileOpen(false);

  // Navigation composes from the core list plus the enabled modules' entries,
  // filtered by what the reader may see (member / admin rows).
  const auth = { admin, loggedIn };
  const topEntries = composeNav("top", enabledModules, auth);
  const libraryEntries = composeNav("library", enabledModules, auth);
  const spaceEntries = composeNav("spaces", enabledModules, auth);
  const footerEntries = composeNav("footer", enabledModules, auth);
  const currentDoc = collapsed
    ? undefined
    : documentation?.pages.find(page => pathname === `/articles/${encodeURIComponent(page.slug)}`);

  /** Collapsed rows have no visible label, so they describe themselves on hover/focus. */
  const tooltipProps = (label: string): TooltipHandlers => {
    if (!collapsed) return {};
    return {
      onMouseEnter: (event) => showTooltip(event.currentTarget, label),
      onMouseLeave: hideTooltip,
      onFocus: (event) => showTooltip(event.currentTarget, label),
      onBlur: hideTooltip,
    };
  };

  const renderEntry = (entry: NavEntry) => (
    <SidebarLink
      key={entry.href}
      href={entry.href}
      active={!currentDoc && isNavActive(pathname, entry.href, collapsed)}
      onClick={close}
      icon={<NavIcon name={entry.icon} />}
      collapsed={collapsed}
      tooltip={tooltipProps(entry.label)}
    >
      {entry.label}
    </SidebarLink>
  );

  const toggleLabel = collapsed ? EXPAND_LABEL : COLLAPSE_LABEL;
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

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
        className={clsx("wiki-sidebar", mobileOpen && "wiki-sidebar-open", collapsed && "wiki-sidebar-collapsed")}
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
          title={collapsed ? undefined : brandName}
          onClick={close}
          {...tooltipProps(brandName)}
        >
          <BrandMark className="wiki-sidebar-brand-mark" imageSize={42} logoMark={logoMark} priority />
          <span className={clsx("wiki-sidebar-brand-name", collapsed && "ui-sr-only")}>{brandName}</span>
        </Link>

        <nav
          className="wiki-sidebar-navigation"
          aria-label="Workspace"
          tabIndex={mobileOpen ? 0 : undefined}
          data-overlay-scrollbar={collapsed ? "off" : undefined}
        >
          <div className="wiki-sidebar-section-links wiki-sidebar-top-group">
            <button
              type="button"
              className="wiki-sidebar-link wiki-sidebar-search-trigger"
              aria-label={`Search ${brandName}`}
              aria-keyshortcuts="Meta+K Control+K"
              onClick={openCommandPalette}
              {...tooltipProps("search")}
            >
              <span className="wiki-sidebar-link-icon">
                <SearchIcon />
              </span>
              <span className={clsx("wiki-sidebar-link-label", collapsed && "ui-sr-only")}>search</span>
              {!collapsed && isMac !== null && <kbd aria-hidden="true">{isMac ? "⌘K" : "ctrl K"}</kbd>}
            </button>
            {topEntries.map(renderEntry)}
          </div>

          {documentation && !collapsed && <DocumentationNavigation index={documentation} current={currentDoc} onNavigate={close} />}

          <SidebarSection title="library" collapsed={collapsed}>
            {libraryEntries.map(renderEntry)}
          </SidebarSection>

          <SidebarSection title="spaces" collapsed={collapsed}>
            {spaceEntries.map(renderEntry)}
            {collapsed ? null : categories.length > 0 ? (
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
            {!collapsed &&
              collections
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
            {!collapsed && (
              <div className="wiki-sidebar-footer-copy">
                <span>{articleCount.toLocaleString()} {articleCount === 1 ? "page" : "pages"}</span>
                <span aria-hidden="true">·</span>
                <span>v{config.version}</span>
              </div>
            )}
            <div className="wiki-sidebar-footer-actions">
              <button
                type="button"
                className="ui-icon-button wiki-sidebar-collapse-toggle"
                onClick={() => { hideTooltip(); toggleCollapsed(); }}
                title={collapsed ? undefined : `${toggleLabel} (${isMac ? "⌘B" : "Ctrl+B"})`}
                aria-label={toggleLabel}
                aria-keyshortcuts="Meta+B Control+B"
                {...tooltipProps(toggleLabel)}
              >
                <ToggleIcon size={16} aria-hidden />
              </button>
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </div>
      </aside>

      {collapsed &&
        tooltip &&
        createPortal(
          <div
            role="tooltip"
            className="wiki-sidebar-tooltip"
            style={{ top: tooltip.top, left: tooltip.left }}
          >
            {tooltip.label}
          </div>,
          document.body,
        )}

      <CommandPalette />
    </>
  );
}

function SidebarSection({
  title,
  collapsed,
  children,
}: {
  title: string;
  collapsed: boolean;
  children: React.ReactNode;
}) {
  const id = `sidebar-${title}`;
  return (
    <section className="wiki-sidebar-section" aria-labelledby={id}>
      <div className="wiki-sidebar-section-header">
        <h2 id={id} className={clsx("wiki-sidebar-section-title", collapsed && "ui-sr-only")}>
          {title}
        </h2>
        {collapsed && <span className="wiki-sidebar-section-divider" aria-hidden="true" />}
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
  collapsed = false,
  tooltip,
}: {
  href: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  collapsed?: boolean;
  tooltip?: TooltipHandlers;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={clsx("wiki-sidebar-link", active && "wiki-sidebar-link-active")}
      title={!collapsed && typeof children === "string" ? children : undefined}
      {...tooltip}
    >
      {icon && <span className="wiki-sidebar-link-icon">{icon}</span>}
      <span className={clsx("wiki-sidebar-link-label", collapsed && "ui-sr-only")}>{children}</span>
    </Link>
  );
}
