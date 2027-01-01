import { stripHtml } from "@/lib/utils";

type TocEntry = {
  level: number;
  text: string;
  id: string;
};

type Props = {
  html: string;
};

export default function TableOfContents({ html }: Props) {
  const { headings } = indexHeadings(html);

  if (headings.length < 3) return null;

  return (
    <div className="wiki-toc">
      <div className="wiki-toc-title">contents</div>
      <ol>
        {headings.map(h => (
          <li key={h.id} style={{ marginInlineStart: `${(h.level - 1) * 0.75}rem` }}>
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function indexHeadings(html: string) {
  const headings: TocEntry[] = [];
  const ids = new Set<string>();
  const content = html.replace(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs: string, inner: string) => {
    const text = stripHtml(inner);
    if (!text) return match;

    const existing = attrs.match(/\sid\s*=\s*["']([^"']+)["']/i)?.[1];
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    let id = existing || base;
    for (let suffix = 2; ids.has(id); suffix++) id = `${base}-${suffix}`;
    ids.add(id);
    headings.push({ level: Number(level), text, id });
    if (id === existing) return match;

    const rest = attrs.replace(/\sid\s*=\s*("[^"]*"|'[^']*')/i, "");
    return `<h${level}${rest} id="${id}">${inner}</h${level}>`;
  });

  return { headings, content };
}
