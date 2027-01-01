import { preset } from "@/presets";
import { isPrivateInstance } from "@/lib/instance-access";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import DocumentTitle from "@/components/layout/DocumentTitle";
import OverlayScrollbar from "@/components/OverlayScrollbar";
import { AdminProvider } from "@/components/AdminContext";
import { SkinProvider } from "@/components/SkinContext";
import { ToastProvider } from "@/components/Toast";
import { config, type WikiSkin } from "@/lib/config";
import { SKINS, SKIN_COOKIE, isWikiSkin } from "@/lib/skin";
import { EnabledModulesProvider } from "@/modules/client";
import { getEnabledModules } from "@/modules/enabled";
import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import MediaShell from "@/components/media/MediaShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const libraryType = DM_Sans({ variable: "--font-dm", subsets: ["latin"], preload: false });
const readingType = Source_Serif_4({ variable: "--font-source", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const readerFonts = [geistSans, geistMono, libraryType, readingType].map(font => font.variable).join(" ");

// Page backgrounds per skin (see styles/tokens.css) for the browser chrome color.
const SKIN_THEME_COLORS: Record<WikiSkin, { light: string; dark: string }> = {
  editorial: { light: "#f3eee5", dark: "#171512" },
  compact: { light: "#eef2f6", dark: "#101824" },
  wiki: { light: "#f8f9fa", dark: "#181a1b" },
  folio: { light: "#ffffff", dark: "#111216" },
};

// One session lookup per request, shared by the layout and the skin resolver.
const getRequestSession = cache(async () => {
  const { getSession } = await import("@/lib/auth");
  return getSession().catch(() => null);
});

async function getAccount() {
  const session = await getRequestSession();
  if (!session) {
    const { registrationAllowed } = await import("@/lib/auth");
    return { user: null, registrationOpen: await registrationAllowed().catch(() => false) };
  }
  const { username, displayName, role } = session;
  return { user: { username, displayName, role }, registrationOpen: false };
}

const resolveRequestSkin = cache(async (): Promise<WikiSkin> => {
  const cookieSkin = (await cookies()).get(SKIN_COOKIE)?.value;
  if (isWikiSkin(cookieSkin)) return cookieSkin;

  const session = await getRequestSession();
  if (session) {
    const { default: prisma } = await import("@/lib/prisma");
    const pref = await prisma.userPreference
      .findUnique({ where: { userId: session.id }, select: { data: true } })
      .catch(() => null);
    const saved = pref?.data;
    if (saved && typeof saved === "object" && "skin" in saved && isWikiSkin(saved.skin)) return saved.skin;
  }

  return config.wikiSkin;
});

export async function generateViewport(): Promise<Viewport> {
  const base: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };
  // The media library is dark; the wiki follows the selected color scheme.
  if (preset.shell === "media") {
    return { ...base, themeColor: "#111113" };
  }
  const colors = SKIN_THEME_COLORS[await resolveRequestSkin().catch(() => config.wikiSkin)];
  return {
    ...base,
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: colors.light },
      { media: "(prefers-color-scheme: dark)", color: colors.dark },
    ],
  };
}

// Static examples have no request cookies at build time. Restore the reader's
// choices before first paint on both exported and server-rendered pages.
const bootstrapScript = `(function () {
  const root = document.documentElement;
  try {
    const skin = document.cookie.match(/(?:^|; *)${SKIN_COOKIE}=([^;]+)/)?.[1];
    if (${JSON.stringify(SKINS)}.includes(skin)) root.dataset.skin = skin;
  } catch {}
  try {
    const theme = localStorage.getItem("theme");
    const dark = theme === "dark" || (!theme && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "dark" : "light";
  } catch {}
})();`;

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(config.baseUrl),
    title: {
      default: config.name,
      template: `${config.name} - %s`,
    },
    description: config.description,
    icons: {
      icon: [{ url: "/brand/arkivel-favicon.svg", sizes: "any", type: "image/svg+xml" }],
      apple: [{ url: config.appIcon, sizes: "512x512", type: "image/png" }],
    },
    openGraph: {
      title: config.name,
      description: config.description,
      images: [{ url: config.logo, width: 1254, height: 1254, alt: `${config.name} logo` }],
    },
  };
}

// These run on every request for every page; the data is global (not
// per-user) and changes rarely, so cache it briefly across requests.
const getShellData = unstable_cache(
  async () => {
    const { default: prisma } = await import("@/lib/prisma");
    const [allCategories, articleCount] = await Promise.all([
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          children: {
            orderBy: { sortOrder: "asc" },
          },
        },
      }).catch(() => []),
      prisma.article.count({ where: { published: true, status: "published" } }).catch(() => 0),
    ]);
    return {
      categories: allCategories.filter((category) => !category.parentId),
      articleCount,
    };
  },
  ["layout-shell-data"],
  { revalidate: 60 },
);

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const { requireRole } = await import("@/lib/auth");

  // Public login/registration pages must not serialize any instance navigation.
  if (isPrivateInstance() && requireRole(await getRequestSession(), "viewer")) {
    const skin = await resolveRequestSkin();
    return <html lang="en" className={readerFonts} data-skin={skin} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: bootstrapScript }} /></head>
      <body className="antialiased">
        <EnabledModulesProvider modules={[]}><SkinProvider skin={skin}>
        <ToastProvider>
          <main id="main-content" style={{ height: "100dvh", overflowY: "auto", maxWidth: "42rem", margin: "auto" }}>{children}</main>
        </ToastProvider></SkinProvider></EnabledModulesProvider>
      </body>
    </html>;
  }

  if (preset.shell === "media") {
    // The library shell: media navigation and pages over the same
    // backend, providers, and account pages. Always dark; no skin switch.
    const [auth, mediaModules] = await Promise.all([
      getAccount(),
      getEnabledModules(),
    ]);
    return (
      <html lang="en" data-site-mode="media" data-theme="dark" data-skin="folio">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
          <a href="#main-content" className="skip-to-content">Skip to content</a>
          <EnabledModulesProvider modules={mediaModules}>
          <SkinProvider skin={null}>
          <AdminProvider auth={auth}>
          <ToastProvider>
            <MediaShell>{children}</MediaShell>
            <DocumentTitle appName={config.name} />
          </ToastProvider>
          </AdminProvider>
          </SkinProvider>
          </EnabledModulesProvider>
        </body>
      </html>
    );
  }

  const [{ categories, articleCount }, auth, skin, modules] =
    await Promise.all([
      getShellData().catch(() => ({
        categories: [],
        articleCount: 0,
      })),
      getAccount(),
      resolveRequestSkin().catch(() => config.wikiSkin),
      getEnabledModules(),
    ]);
  const feedsEnabled = modules.includes("feeds");
  const collections = modules.includes("collections")
    ? await import("@/modules/collections/queries")
        .then(({ listCollections }) => listCollections())
        .then((list) =>
          list.map((collection) => ({
            id: collection.id,
            name: collection.name,
            slug: collection.slug,
            categoryId: collection.category?.id ?? null,
          })),
        )
        .catch(() => [])
    : [];

  return (
    <html
      lang="en"
      className={readerFonts}
      data-site-mode={preset.shell}
      data-skin={skin}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
        {feedsEnabled && (
          <>
            <link rel="alternate" type="application/rss+xml" title={`${config.name} RSS Feed`} href="/feed.xml" />
            <link rel="alternate" type="application/atom+xml" title={`${config.name} Atom Feed`} href="/feed/atom" />
          </>
        )}
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-to-content">skip to content</a>
        <EnabledModulesProvider modules={modules}>
        <SkinProvider skin={skin}>
        <AdminProvider auth={auth}>
        <ToastProvider>
          <div className="wiki-layout">
            <Navigation
              documentation={preset.shell === "docs" ? await import("@/documentation/queries").then(m => m.getDocumentationIndex()) : undefined}
              articleCount={articleCount}
              brandName={config.name}
              categories={categories}
              collections={collections}
              logoMark={config.logoMark}
            />

            <div className="wiki-content-shell">
              <main id="main-content" className="wiki-main-content">
                {children}
              </main>
            </div>
          </div>
          <DocumentTitle appName={config.name} />
          <OverlayScrollbar />
        </ToastProvider>
        </AdminProvider>
        </SkinProvider>
        </EnabledModulesProvider>
      </body>
    </html>
  );
}
