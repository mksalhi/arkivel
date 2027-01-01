import { expect, test, type Page } from "@playwright/test";

const folio = (process.env.NEXT_PUBLIC_ARKIVEL_SKIN ?? "folio") === "folio";

const coreRoutes = [
  "/",
  "/search",
  "/articles",
  "/categories",
  "/categories/architecture",
  "/tags",
  "/recent-changes",
  "/help",
  "/articles/architecture-decisions",
];

async function expectNoHorizontalOverflow(page: Page, route: string) {
  const metrics = await page.evaluate(() => ({
    body: document.body.scrollWidth,
    client: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  const overflow = Math.max(metrics.body, metrics.document) - metrics.client;

  expect(overflow, `${route} has ${overflow}px of horizontal overflow`).toBeLessThanOrEqual(2);
}

test("core routes stay inside the phone and desktop viewport", async ({ page }) => {
  for (const route of coreRoutes) {
    await test.step(route, async () => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("#main-content")).toBeVisible();
      await expectNoHorizontalOverflow(page, route);
      expect(await page.locator(".wiki-layout").boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
    });
  }
});

test("mobile navigation and the palette restore focus one layer at a time", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/articles/architecture-decisions");

  const menu = page.getByRole("button", { name: "Open navigation" });
  const drawer = page.getByRole("dialog", { name: /navigation/i });
  const search = drawer.getByRole("button", { name: "Search Arkivel" });
  await menu.click();
  await search.click();
  await expect(page.getByRole("combobox", { name: /search pages/i })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  const context = page.getByRole("button", { name: folio ? "Contents" : "Open page context" });
  await context.click();
  await page.getByRole("tab", { name: "outline" }).click();
  await expect(page.getByRole("navigation", { name: "Page outline" }).getByRole("link", { name: "decisions" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(context).toBeFocused();
});

test("Folio switches between browsing and a focused reader with the keyboard", async ({ page }) => {
  test.skip(!folio);
  await page.goto("/articles/architecture-decisions");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation).toBeVisible();
  await page.getByRole("button", { name: "Focus on reading" }).click();
  await expect(navigation).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "architecture decisions" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(navigation).toBeVisible();
  await page.keyboard.press("Control+b");
  const directory = page.getByRole("dialog", { name: "navigation" });
  await expect(directory.getByRole("link", { name: /all pages/i })).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("option", { name: "all pages", selected: true, exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/articles$/);
  await expect(directory).toBeHidden();
  await expect(navigation).toBeVisible();
});

test("Folio opens a space as a book and keeps the reading order in list view", async ({ page, isMobile }) => {
  test.skip(!folio);
  await page.goto("/categories/architecture");
  const pages = page.getByRole("list", { name: /^\d+ pages$/ });
  const entries = pages.getByRole("listitem");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "engineering", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
  const links = pages.getByRole("link");
  const order = await links.allTextContents();
  const firstRow = () => entries.evaluateAll(nodes => nodes.slice(0, 2).map(el => el.getBoundingClientRect().top));
  const grid = await firstRow();
  expect(grid[0] === grid[1]).toBe(!isMobile);

  await page.getByRole("button", { name: "List view" }).click();
  const list = await firstRow();
  expect(list[1]).toBeGreaterThan(list[0]);
  await expect(links).toHaveText(order);
  await page.goto("/categories/decisions");
  await page.getByRole("link", { name: "Start reading" }).click();
  await expect(page).toHaveURL(/\/articles\/architecture-decisions$/);
});

test("Folio filters the library and lets readers clear the selection", async ({ page }) => {
  test.skip(!folio);
  await page.goto("/articles");
  const filters = page.getByRole("button", { name: "Filters", exact: true });
  const sheet = page.getByRole("dialog", { name: "Page filters" });
  await filters.click();
  await sheet.getByLabel("space", { exact: true }).selectOption("decisions");
  await sheet.getByRole("button", { name: "Apply filters" }).click();
  await expect(sheet).toBeHidden();
  const entries = page.getByRole("list", { name: "pages", exact: true }).getByRole("listitem");
  await expect(entries).toHaveCount(1);
  await expect(entries).toContainText("architecture decisions");
  await filters.click();
  await sheet.getByRole("link", { name: "Clear" }).click();
  await expect(page).toHaveURL(/\/articles$/);
  await expect(entries.nth(1)).toBeVisible();
});
