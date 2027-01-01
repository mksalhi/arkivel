import type { PropertyValues } from "@/modules/collections/properties";
import { CATALOG } from "@/modules/media/catalog";
import { watchlistProperties } from "@/modules/media/tmdb";
import type { TemplateId } from "@/modules/collections/templates";

type Sample = { title: string; properties: PropertyValues };

function daysFromNow(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function title(id: number, status: "queued" | "watching" | "watched" | "dropped", extra: PropertyValues = {}): Sample {
  const entry = CATALOG.find((candidate) => candidate.id === id);
  if (!entry) throw new Error(`watchlist: no catalogue entry ${id}`);
  return { title: entry.title, properties: { ...watchlistProperties(entry), status, sample: true, ...extra } };
}

export function sampleItems(template: TemplateId): Sample[] {
  if (template === "tasks") return [
    {
      title: "write the welcome page",
      properties: { status: "todo", priority: "high", due: daysFromNow(3), notes: "how to log in, where the spaces are, how to make a first page." },
    },
    {
      title: "review last week's meeting notes",
      properties: { status: "in_progress", priority: "medium", due: daysFromNow(1), notes: "pull the decisions out into their own pages." },
    },
    {
      title: "tag the untagged pages",
      properties: { status: "todo", priority: "low", due: daysFromNow(7) },
    },
    {
      title: "set up the reading list",
      properties: { status: "done", priority: "low", due: daysFromNow(-2), notes: "done — see the reading list collection." },
    },
  ];
  if (template === "reading_list") return [
    { title: "How to Take Smart Notes", properties: { status: "reading", author: "Sönke Ahrens" } },
    {
      title: "Working in Public",
      properties: { status: "to_read", author: "Nadia Eghbal", url: "https://press.stripe.com/working-in-public" },
    },
  ];
  if (template === "watchlist") return [
    title(95396, "watching"),
    title(136315, "watching"),
    title(693134, "queued"),
    title(666277, "queued"),
    title(976893, "queued"),
    title(126308, "queued"),
    title(120467, "watched", { rating: 9, watched_on: daysFromNow(-12) }),
    title(545611, "watched", { rating: 8, watched_on: daysFromNow(-30) }),
    title(244786, "watched", { rating: 9, watched_on: daysFromNow(-45) }),
    title(67070, "dropped"),
  ];
  return [];
}
