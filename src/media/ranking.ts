import { CATALOG } from "@/modules/media/catalog";
import { moodLabel, toMediaType } from "./convert";
import type { Mood, WatchlistItem } from "./types";

const RELATED: Record<string, string[]> = {
  "feel-good": ["happy", "uplifting", "comfort", "warm", "hopeful", "good"],
  thrilling: ["thriller", "edge", "suspense", "tense", "exciting"],
  romantic: ["love", "date", "romance"],
  dark: ["grim", "gritty", "bleak"],
  funny: ["laugh", "comedy", "fun", "light"],
  "thought-provoking": ["think", "thoughtful", "mind", "smart", "cerebral"],
  "action-packed": ["action", "adventure", "epic"],
  relaxing: ["relax", "cozy", "easy", "calm", "quiet"],
  scary: ["horror", "scare", "creepy"],
  inspiring: ["inspire", "motivation", "hope"],
};

export type RankedPick = { item: WatchlistItem; matched: Mood[]; score: number };

const catalogueMoods = (item: WatchlistItem): Mood[] =>
  (CATALOG.find((entry) => entry.id === item.tmdb_id && toMediaType(entry.media) === item.media_type)?.moods ?? [])
    .map(moodLabel)
    .filter((mood): mood is Mood => Boolean(mood));

/** Pure ranking: mood-tag matches (own tags plus the catalogue's) first, then TMDB score, then title. */
export function rankForMood(items: WatchlistItem[], mood: string): RankedPick[] {
  const words = mood.toLowerCase();
  return items
    .map((item) => {
      const tags = [...new Set([...item.moods, ...catalogueMoods(item)])];
      const matched = tags.filter((tag) => words.includes(tag.toLowerCase()) || RELATED[tag.toLowerCase()]?.some((word) => new RegExp(`\\b${word}\\b`, "i").test(words)));
      return { item, matched, score: matched.length * 100 + (item.metadata?.vote_average ?? 0) };
    })
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
}

export function localPicks(items: WatchlistItem[], mood: string, count: number) {
  const candidates = items.filter((item) => item.status === "plan_to_watch" || item.status === "watching");
  const ranked = rankForMood(candidates, mood);
  const matches = ranked.filter((pick) => pick.matched.length > 0);
  const picks = (matches.length ? matches : ranked).slice(0, count);
  const message = matches.length
    ? "Picked from your unwatched library using mood tags and catalogue ratings."
    : "No exact mood-tag matches in your unwatched library. Here are a few saved titles to explore instead.";
  return { ranked, picks, message: candidates.length ? message : "Save something to your watchlist to get a pick for tonight.", fallback: !matches.length && candidates.length > 0 };
}

export function recommendations(picks: RankedPick[]) {
  return picks.map(({ item, matched }) => ({
    ...item,
    reason: matched.length ? `A match for ${matched.slice(0, 2).join(" and ").toLowerCase()}.` : "Something from your saved list to try tonight.",
  }));
}
