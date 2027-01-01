import { expect, test } from "@playwright/test";

const folio = (process.env.NEXT_PUBLIC_ARKIVEL_SKIN ?? "folio") === "folio";

test.describe("focused core navigation", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "core navigation runs once on desktop");
  });

  test("home renders the wiki shell and Arkivel SVG mark", async ({ page }) => {
    await page.goto("/");
    if (process.env.NEXT_PUBLIC_ARKIVEL_SKIN) {
      await expect(page.locator("html")).toHaveAttribute("data-skin", process.env.NEXT_PUBLIC_ARKIVEL_SKIN);
    }

    const heading = process.env.ARKIVEL_PRESET === "docs" ? "Arkivel guide" : folio ? "Library" : "home";
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();

    const navigation = folio ? page.getByRole("banner") : page.getByRole("complementary", { name: "Wiki navigation" });
    await expect(navigation).toBeVisible();
    await expect(navigation.getByRole("link", { name: "Arkivel home" })).toBeVisible();

    const mark = navigation.locator('img[src*="arkivel-logo.svg"]');
    await expect(mark).toHaveCount(1);
    await expect(mark).toBeVisible();

    const asset = await page.request.get("/brand/arkivel-logo.svg");
    expect(asset.ok()).toBe(true);
    expect(await asset.text()).toContain("<title>Arkivel logo</title>");
  });

  test("a Folio cover, page preview and space link open their own destinations", async ({ page }) => {
    test.skip(!folio || process.env.ARKIVEL_PRESET === "docs");
    await page.goto("/");
    await page.getByRole("link", { name: /^decisions · \d+ pages?$/i }).click();
    await expect(page).toHaveURL(/\/categories\/decisions$/);
    const title = page.getByRole("link", { name: "architecture decisions", exact: true });
    await expect(title).toBeVisible();
    await page.goBack();
    await page.getByRole("button", { name: "List view" }).click();
    const entry = page.getByRole("listitem").filter({ has: title });
    await entry.getByRole("link", { name: "decisions", exact: true }).click();
    await expect(page).toHaveURL(/\/categories\/decisions$/);
    await page.goBack();
    await page.getByRole("button", { name: "Grid view" }).click();
    await title.click();
    await expect(page).toHaveURL(/\/articles\/architecture-decisions$/);
  });

  test("search finds the seeded article", async ({ page }) => {
    await page.goto("/search");

    const query = page.locator("#search-page-query");
    await expect(query).toBeFocused();
    await query.fill("architecture decisions");
    await query.press("Enter");

    await expect(page).toHaveURL(/\/search\?q=architecture(?:\+|%20)decisions$/);
    await expect(page.getByRole("link", { name: "architecture decisions", exact: true })).toBeVisible();
  });

  test("hydrated settings restores the built site skin and public branding", async ({ page, context }) => {
    const expectedSkin = process.env.NEXT_PUBLIC_ARKIVEL_SKIN || "folio";
    const otherSkin = expectedSkin === "wiki" ? "folio" : "wiki";
    const expectedName = process.env.NEXT_PUBLIC_ARKIVEL_NAME?.trim() || "Arkivel";
    const expectedBaseUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
    const expectedLogo = process.env.NEXT_PUBLIC_ARKIVEL_LOGO?.trim() || "/brand/arkivel-logo.png";
    await context.clearCookies({ name: "arkivel-skin" });
    await page.goto("/settings");
    await page.locator("main").getByRole("link", { name: "Log in", exact: true }).click();
    await page.getByLabel("username", { exact: true }).fill("smoke-admin");
    await page.getByLabel("password", { exact: true }).fill(process.env.SMOKE_ADMIN_PASSWORD || "arkivel-smoke-admin");
    await page.getByRole("button", { name: "log in", exact: true }).click();
    await expect(page).toHaveURL(/\/settings$/);
    const siteDefault = page.getByRole("radio", { name: /^site default \(/ });
    await expect(siteDefault).toHaveAccessibleName(new RegExp(`^site default \\(${expectedSkin}\\)`));
    await page.locator(`input[name="skin"][value="${otherSkin}"]`).check();
    await expect(page.locator("html")).toHaveAttribute("data-skin", otherSkin);
    await siteDefault.check();
    await expect(siteDefault).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("data-skin", expectedSkin);
    await expect.poll(async () => (await context.cookies()).some((cookie) => cookie.name === "arkivel-skin")).toBe(false);
    await page.reload();
    await expect(siteDefault).toHaveAccessibleName(new RegExp(`^site default \\(${expectedSkin}\\)`));
    await expect(page.locator("html")).toHaveAttribute("data-skin", expectedSkin);

    const manifestResponse = await page.request.get("/manifest.webmanifest");
    expect(manifestResponse.ok()).toBe(true);
    expect(await manifestResponse.json()).toMatchObject({ name: expectedName, start_url: "/", scope: "/" });
    const navigation = folio ? page.getByRole("banner") : page.getByRole("complementary", { name: "Wiki navigation" });
    await expect(navigation.getByRole("link", { name: `${expectedName} home`, exact: true })).toBeVisible();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new URL(expectedLogo, expectedBaseUrl).href);
  });

  test("core index and guide routes render their primary heading", async ({ page }) => {
    const routes = [
      { heading: /^all pages$/i, path: "/articles" },
      { heading: /^spaces$/i, path: "/categories" },
      { heading: /tags/i, path: "/tags" },
      { heading: /^inbox$/i, path: "/recent-changes" },
      { heading: /^help$/i, path: "/help" },
    ];

    for (const route of routes) {
      await test.step(route.path, async () => {
        const response = await page.goto(route.path);
        expect(response?.status()).toBeLessThan(400);
        await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
      });
    }
  });
});
