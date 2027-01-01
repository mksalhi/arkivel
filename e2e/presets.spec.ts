import { expect, test, type Page } from "@playwright/test";
import type { Setup } from "../src/presets/setup";
import type { Library } from "../src/media/types";

const preset = process.env.ARKIVEL_PRESET || "wiki";
const endpoint = "/api/admin/setup";

async function login(page: Page): Promise<Setup> {
  await page.route("https://image.tmdb.org/**", (route) => route.abort());
  expect((await page.request.get(endpoint)).status()).toBe(401);
  await expect(await page.request.post("/api/auth/login", {
    data: { username: "smoke-admin", password: process.env.SMOKE_ADMIN_PASSWORD || "arkivel-smoke-admin" },
  })).toBeOK();
  return (await page.request.get(endpoint)).json();
}

test("add a watchlist and coursework without replacing the wiki", async ({ page, isMobile }) => {
  test.skip(isMobile || preset !== "wiki");
  const initial = await login(page);
  const media = initial.previews.find((plan) => plan.id === "media");
  await page.goto("/admin/setup");
  await page.getByRole("main").locator("summary").filter({ hasText: "media library" }).click();
  if (media?.create.length) {
    await expect(page.getByRole("checkbox", { name: /include examples in watchlist/ })).not.toBeChecked();
    await page.getByRole("button", { name: "add media library" }).click();
  }
  await expect(page.getByRole("link", { name: "episodes", exact: true }).first()).toBeVisible();
  if (media?.create.length) {
    const stale = await page.request.post(endpoint, { data: { preview: media } });
    expect(stale.status()).toBe(409);
  }
  await page.getByRole("main").locator("summary").filter({ hasText: "course workspace" }).click();
  if (initial.previews.find((plan) => plan.id === "course-workspace")?.create.length) {
    await page.getByRole("button", { name: "add course workspace" }).click();
  }
  await expect(page.getByRole("link", { name: "coursework", exact: true }).first()).toBeVisible();
  const { modules, previews }: Setup = await (await page.request.get(endpoint)).json();
  const preview = previews.find((plan) => plan.id === "media");
  const repeat = await page.request.post(endpoint, { data: { preview, samples: true } });
  expect(await repeat.json()).toEqual({ added: [], created: [], items: 0 });
  expect(modules.enabled).toEqual([...modules.defaults, "media"]);
  expect(await (await page.request.get("/api/media/watchlist")).json()).toEqual([]);
  const courses = await (await page.request.get("/api/collections/courses")).json();
  const work = await (await page.request.get("/api/collections/coursework")).json();
  expect(work.schema).toContainEqual(expect.objectContaining({ id: "course", type: "relation", collectionId: courses.id }));
  await page.goto("/discover");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await page.goto("/search");
  await expect(page.locator("#search-page-query")).toBeVisible();
});

test("set up a keyless media library and restore an episode mark", async ({ page, isMobile }) => {
  test.skip(isMobile || preset !== "media");
  const initial = await login(page);
  const fresh = initial.previews.find((plan) => plan.id === "media")?.create.length;
  const api = page.request;
  const empty = await api.put(endpoint, { data: { enabled: [] } });
  expect(await empty.json()).toMatchObject({ enabled: ["collections", "media"], requested: [] });
  if (fresh) {
    await page.goto("/");
    await page.getByRole("link", { name: "Open setup" }).click();
  } else {
    await page.goto("/admin/setup");
  }
  await page.getByRole("main").locator("summary").filter({ hasText: "modules · 2 of 9" }).click();
  await expect(page.getByRole("button", { name: "media", exact: true })).toBeDisabled();
  if (fresh) {
    await page.getByRole("checkbox", { name: /include examples in watchlist/ }).check();
    await page.getByRole("button", { name: "finish setup" }).click();
  }
  await expect(page.getByRole("link", { name: "episodes", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "reset to defaults" }).click();
  await expect(page.getByRole("main").locator("summary").filter({ hasText: "modules · 5 of 9" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Your watchlist", exact: true })).toContainText("10 titles");
  await page.goto("/search");
  await page.getByRole("textbox", { name: "Search titles" }).fill("severance");
  await expect(page.getByRole("button", { name: "Severance is in your library" })).toBeVisible();
  const mood = await api.post("/api/media/mood", { data: { mood: "thrilling" } });
  const picks = await mood.json();
  expect(picks.source).toBe("local");
  expect(picks.recommendations.length).toBeGreaterThan(0);
  const library: Library = await (await api.get("/api/media/library")).json();
  expect(library.items).toHaveLength(10);
  const show = library.items.find((item) => item.title === "Severance");
  const path = `/api/media/watchlist/${show?.id}/episodes`;
  const mark = { season_number: 1, episode_number: 1 };
  await expect(await api.post(path, { data: { episodes: [mark] } })).toBeOK();
  const backup = await (await api.get("/api/media/library")).json();
  await expect(await api.delete(path, { data: mark })).toBeOK();
  const restored = await api.put("/api/media/library", { data: { backup } });
  expect(await restored.json()).toMatchObject({ episodesAdded: 1 });
  expect(await (await api.get(path)).json()).toMatchObject([mark]);
});
