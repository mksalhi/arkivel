import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { articleFindMany, articleCount } = vi.hoisted(() => ({
  articleFindMany: vi.fn(), articleCount: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/articles/architecture-decisions",
  useRouter: () => ({ refresh: () => undefined }),
}));

vi.mock("@/lib/auth", () => ({ isAdmin: async () => false }));

vi.mock("@/lib/prisma", () => ({
  default: {
    category: {
      findMany: async () => [{ name: "decisions", slug: "decisions", _count: { articles: 1 } }],
    },
    article: {
      findMany: articleFindMany,
      count: articleCount,
    },
  },
}));

import { EnabledModulesProvider } from "@/modules/client";
import ArticleRightSidebar from "@/components/ArticleRightSidebar";
import WikiHome from "@/components/WikiHome";
import Sidebar from "@/components/layout/Sidebar";
import { SkinProvider } from "@/components/SkinContext";

describe("focused wiki shell", () => {
  beforeEach(() => {
    articleFindMany.mockReset();
    articleCount.mockReset();
  });

  it("renders the Arkivel mark, focused library links, search, and spaces", () => {
    const html = renderToStaticMarkup(
      <Sidebar
        brandName="Arkivel"
        logoMark="/brand/arkivel-logo.svg"
        articleCount={12}
        categories={[
          {
            id: "engineering",
            name: "engineering",
            slug: "engineering",
            children: [
              {
                id: "decisions",
                name: "decisions",
                slug: "decisions",
              },
            ],
          },
        ]}
      />,
    );

    expect(html).toContain('src="/brand/arkivel-logo.svg"');
    expect(html).toContain('aria-label="Search Arkivel"');
    expect(html).toContain("wiki-sidebar-search-trigger");
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("all pages");
    expect(html).toContain("engineering");
    expect(html).toContain("decisions");
    expect(html).toContain("wiki-sidebar-section-title");
    expect(html).not.toContain("command center");
    expect(html).not.toContain("marketplace");
  });

  it("keeps the article context rail to graph and outline", () => {
    const html = renderToStaticMarkup(
      <EnabledModulesProvider modules={["graph"]}>
        <SkinProvider skin="wiki"><ArticleRightSidebar
          slug="architecture-decisions"
          backlinks={[{ id: "source", title: "engineering handbook", slug: "engineering-handbook" }]}
        /></SkinProvider>
      </EnabledModulesProvider>,
    );

    expect(html).toContain('aria-label="Page context"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain(">graph</button>");
    expect(html).toContain(">outline</button>");
    expect(html).not.toContain(">links</button>");
  });

  it("links to spaces and recent pages on the wiki home", async () => {
    articleFindMany.mockResolvedValue([
      {
        id: "article-1",
        title: "architecture decisions",
        slug: "architecture-decisions",
        excerpt: "records the key architecture decisions for arkivel.",
        updatedAt: new Date("2026-08-30T12:00:00.000Z"),
        category: { name: "decisions", slug: "decisions" },
      },
    ]);
    articleCount.mockResolvedValue(1);

    const html = renderToStaticMarkup(await WikiHome());

    const home = document.createElement("main");
    home.innerHTML = html;
    expect(home.querySelector("h1")?.textContent).toBe("Library");
    expect(home.querySelector('a[href="/articles/new"]')).toBeNull();
    expect(home.querySelector('a[href="/categories/decisions"]')?.getAttribute("aria-label")).toContain("1 page");
    expect(html).toContain("recently updated");
    expect(html).toContain("architecture decisions");
    expect(html).toContain('/articles/architecture-decisions');
    expect(html).not.toContain("reading queue");
    expect(html).not.toContain("command center");
  });
});
