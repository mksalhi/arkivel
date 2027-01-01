import { mkdir, writeFile } from "node:fs/promises";
import { NextRequest } from "next/server";
import { GET as graph } from "@/app/api/graph/route";
import { config } from "@/lib/config";
import prisma from "@/lib/prisma";
import { titleDetail, toSearchResult } from "@/media/detail";
import { toMediaType } from "@/media/convert";
import { libraryHealth, readLibrary } from "@/media/library";
import { CATALOG } from "@/modules/media/catalog";
import { getEnabledModules } from "@/modules/enabled";
import { preset } from "@/presets";
import { pages } from "./pages-index";

export async function snapshot() {
  const responses: Record<string, unknown> = {};
  const articles = await pages();
  const modules = await getEnabledModules();
  if (modules.includes("graph")) {
    async function saveGraph(query: string) {
      const key = "/api/graph" + query;
      const result = await graph(new NextRequest(config.baseUrl + key));
      if (!result.ok) throw new Error(`Could not export ${key}`);
      responses[key] = await result.json();
    }
    await saveGraph("");
    for (const { slug } of articles) {
      for (let depth = 1; depth <= 5; depth++) await saveGraph(`?center=${slug}&depth=${depth}`);
    }
  }
  if (preset.shell === "media") {
    const library = await readLibrary();
    responses["/api/media/library"] = library;
    responses["/api/media/health"] = await libraryHealth(false);
    responses["/api/media/watchlist"] = library.items;
    for (const { id } of library.items) {
      responses[`/api/media/watchlist/${id}/episodes`] = library.episodes.filter(ep => ep.watchlist_item_id === id);
    }
    for (const title of CATALOG) {
      responses[`/api/media/tmdb/${title.id}`] = await titleDetail(toMediaType(title.media), title.id, true);
    }
    responses["/api/media/titles"] = CATALOG.map(toSearchResult);
  } else {
    const items = await prisma.collectionItem.findMany({ select: { id: true, collectionId: true, title: true } });
    for (const { id, collectionId, title } of items) responses[`/api/collections/${collectionId}/items/${id}`] = { title };
    for (const { id, title } of articles) responses[`/api/articles/${id}`] = { title };
  }
  await mkdir("examples/public/api/auth", { recursive: true });
  await writeFile("examples/public/api/auth/check", JSON.stringify({ admin: false, user: null, registrationOpen: false }));
  await writeFile("examples/snapshot.json", JSON.stringify({ articles, responses }));
}
