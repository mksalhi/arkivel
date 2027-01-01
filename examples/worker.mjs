import { articles, responses } from "./snapshot.json";
import { searchCatalog } from "../src/modules/media/tmdb";
import { localPicks, recommendations } from "../src/media/ranking";
import { matches } from "./search";

const worker = {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    const watchlist = responses["/api/media/watchlist"];
    if (watchlist && pathname === "/api/media/mood" && request.method === "POST") {
      if (Number(request.headers.get("content-length") ?? Infinity) > 4096) return new Response(null, { status: 413 });
      const body = await request.json().catch(() => null);
      const mood = typeof body?.mood === "string" ? body.mood.trim() : "";
      if (!mood || mood.length > 500) return Response.json({ error: "Describe a mood in 1–500 characters." }, { status: 400 });
      const { picks, fallback, message } = localPicks(watchlist, mood, 4);
      return Response.json({ mood, source: "local", fallback, message, recommendations: recommendations(picks) });
    }
    if (request.method !== "GET") return Response.json({ error: "Read-only example" }, { status: 405 });
    const query = searchParams.get("q")?.slice(0, 300) ?? "";
    if (pathname === "/api/search") {
      const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
      const results = matches(articles, query).slice(0, limit).map(({ id, title, slug, category }) => ({ id, title, slug, category }));
      return Response.json({ results });
    }
    if (watchlist && pathname === "/api/media/titles") {
      const titles = new Set(searchCatalog(query).map(title => title.id));
      return Response.json(responses[pathname].filter(title => titles.has(title.id)));
    }
    if (pathname === "/api/graph" && responses[pathname]) {
      const center = searchParams.get("center");
      const depth = searchParams.get("depth") || "2";
      return Response.json(responses[`/api/graph?center=${center}&depth=${depth}`] ?? responses[pathname]);
    }
    if (!Object.hasOwn(responses, pathname)) return Response.json({ error: "Not found" }, { status: 404 });
    const headers = pathname === "/api/media/library" ? { "Content-Disposition": 'attachment; filename="arkivel-library.json"' } : {};
    return Response.json(responses[pathname], { headers });
  },
};

export default worker;
