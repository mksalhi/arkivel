import { expect, test, type Page } from "@playwright/test";

const folio = (process.env.NEXT_PUBLIC_ARKIVEL_SKIN ?? "folio") === "folio";

const coreRoutes = [
  "/",
  "/search",
  "/articles",
  "/categories",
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
