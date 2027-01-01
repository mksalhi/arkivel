import { config, WIKI_SKINS, type WikiSkin } from "./config";

export const SKINS: readonly WikiSkin[] = WIKI_SKINS;
export const SKIN_COOKIE = "arkivel-skin";
const SKIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const SKIN_LABELS: Record<WikiSkin, { name: string; description: string }> = {
  editorial: { name: "editorial", description: "warm paper and a spacious serif text column" },
  compact: { name: "compact", description: "tight rows and wide tables for scanning lists" },
  folio: {
    name: "folio",
    description: "illustrated books, bottom tabs on phones and a focus mode",
  },
  wiki: {
    name: "wiki",
    description: "blue links, framed tables and a classic toolbar",
  },
};

export function isWikiSkin(value: unknown): value is WikiSkin {
  return SKINS.some(skin => skin === value);
}

export function applySkin(skin: WikiSkin | "") {
  document.documentElement.dataset.skin = skin || config.wikiSkin;
  document.cookie = `${SKIN_COOKIE}=${skin}; path=/; max-age=${skin ? SKIN_COOKIE_MAX_AGE : 0}; samesite=lax`;
}

export function currentSkin(): WikiSkin {
  const value = document.documentElement.getAttribute("data-skin");
  return isWikiSkin(value) ? value : "folio";
}
