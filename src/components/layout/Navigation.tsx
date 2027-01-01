"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronDown, CircleEllipsis, Library, Search, Shapes } from "lucide-react";
import { useAdmin, useLoggedIn } from "@/components/AdminContext";
import { useSkin } from "@/components/SkinContext";
import BrandMark from "@/components/brand/BrandMark";
import DocumentationNavigation from "@/components/documentation/DocumentationNavigation";
import { NavIcon } from "@/components/icons";
import ThemeToggle from "@/components/ThemeToggle";
import { Sheet, SkinPicker } from "@/components/ui";
import { useEnabledModules } from "@/modules/client";
import { composeNav } from "@/modules/navigation";
import CommandPalette, { isEditableTarget, openCommandPalette, SearchShortcut } from "./CommandPalette";
import Sidebar, { type NavigationProps } from "./Sidebar";
import UserMenu from "./UserMenu";

export default function Navigation(props: NavigationProps) {
  const skin = useSkin();
  return (
    <>
      {skin === "folio" ? <FolioNavigation {...props} /> : <Sidebar {...props} />}
      <CommandPalette />
    </>
  );
}

function FolioNavigation({ brandName, logoMark, documentation, categories, collections = [] }: NavigationProps) {
  const path = usePathname();
  const modules = useEnabledModules();
  const auth = { admin: useAdmin(), loggedIn: useLoggedIn() };
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const close = () => setOpenAt(null);
  if (openAt && !open) close();
  const current = documentation?.pages.find(page => path === `/articles/${encodeURIComponent(page.slug)}`);
  const reading = path.startsWith("/articles") || path.startsWith("/handbook/");
  const top = composeNav("top", modules, auth);
  const library = composeNav("library", modules, auth);
  const destinations = [...library, ...top, ...composeNav("spaces", modules, auth), ...composeNav("footer", modules, auth)];

  useEffect(() => {
    function browse(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.shiftKey || isEditableTarget(event.target)) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setOpenAt(value => value ? null : path);
      }
    }
    window.addEventListener("keydown", browse);
    return () => window.removeEventListener("keydown", browse);
  }, [path]);

  return (
    <header className="folio-bar">
      <div className="folio-bar-inner">
        <Link href="/" className="folio-brand" aria-label={`${brandName} home`}>
          <BrandMark logoMark={logoMark} imageSize={36} priority />
          <span>{brandName}</span>
        </Link>
        <nav aria-label="Main navigation" className="folio-tabs">
          <Link href="/" aria-current={path === "/" ? "page" : reading ? "location" : undefined}>
            <Library aria-hidden />{documentation ? "Guide" : "Library"}
          </Link>
          <Link href="/categories" aria-current={path.startsWith("/categories") ? "page" : undefined}>
            <Shapes aria-hidden />Spaces
          </Link>
          {library.filter(item => item.href === "/collections").map(item => (
            <Link key={item.href} href={item.href} aria-current={path.startsWith(item.href) ? "page" : undefined}>
              <NavIcon name={item.icon} />Collections
            </Link>
          ))}
          <button type="button" className="folio-tab-search" aria-current={path === "/search" ? "page" : undefined} onClick={openCommandPalette}><Search aria-hidden />Search</button>
          <button
            type="button" aria-label={documentation ? "Open navigation (Chapters)" : "Open navigation (Browse)"} aria-expanded={open} aria-haspopup="dialog"
            aria-keyshortcuts="Meta+B Control+B" onClick={() => setOpenAt(path)}
          >
            {documentation ? <BookOpen aria-hidden /> : <CircleEllipsis aria-hidden />}
            {documentation ? "Chapters" : "Browse"}<ChevronDown size={14} aria-hidden />
          </button>
        </nav>
        <button type="button" className="folio-find" aria-label={`Search ${brandName}`} aria-keyshortcuts="Meta+K Control+K" onClick={openCommandPalette}>
          <Search size={18} aria-hidden /> Search <SearchShortcut />
        </button>
        <div className="folio-tools"><SkinPicker /><ThemeToggle /><UserMenu /></div>
      </div>

      {open && (
        <Sheet title={documentation ? "Chapters" : "Browse"} label="navigation" close={close}>
          <button type="button" className="folio-find" aria-label={`Search ${brandName}`} onClick={openCommandPalette}>
            <Search size={18} aria-hidden /> Search {brandName}
          </button>
          {documentation && <DocumentationNavigation index={documentation} current={current} onNavigate={close} />}
          <nav className="folio-directory" aria-label="Workspace">
            {destinations.map(item => (
              <Link key={item.href} href={item.href} onClick={close} aria-current={path === item.href ? "page" : undefined}>
                <NavIcon name={item.icon} /><span>{item.label}</span>
              </Link>
            ))}
          </nav>
          {categories.length > 0 && (
            <section>
              <h3>Spaces</h3>
              <div className="folio-directory">
                {categories.flatMap(space => [space, ...space.children ?? []]).map(space => (
                  <Link href={`/categories/${encodeURIComponent(space.slug)}`} key={space.id} onClick={close}>{space.name}</Link>
                ))}
              </div>
            </section>
          )}
          {collections.length > 0 && (
            <section>
              <h3>Collections</h3>
              <div className="folio-directory">
                {collections.map(list => (
                  <Link href={`/collections/${encodeURIComponent(list.slug)}`} key={list.id} onClick={close}>{list.name}</Link>
                ))}
              </div>
            </section>
          )}
        </Sheet>
      )}
    </header>
  );
}
