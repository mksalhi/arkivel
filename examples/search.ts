import type { pages } from "./pages-index";

export function matches(index: Awaited<ReturnType<typeof pages>>, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return index.filter(page => {
    const text = [page.title, page.excerpt, page.text, page.category?.name, ...page.labels].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
}
