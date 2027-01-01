import { stripHtml } from "@/lib/utils";

function indexHeadings(html: string) {
  const ids = new Set<string>();
  return html.replace(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs: string, inner: string) => {
    const text = stripHtml(inner);
    if (!text) return match;

    const existing = attrs.match(/\sid\s*=\s*["']([^"']+)["']/i)?.[1];
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    let id = existing || base;
    for (let suffix = 2; ids.has(id); suffix++) id = `${base}-${suffix}`;
    ids.add(id);
    if (id === existing) return match;

    const rest = attrs.replace(/\sid\s*=\s*("[^"]*"|'[^']*')/i, "");
    return `<h${level}${rest} id="${id}">${inner}</h${level}>`;
  });
}

type ArticleContentProps = {
  className?: string;
  dir?: "ltr" | "rtl";
  html: string;
};

function appendFootnoteSection(html: string): string {
  const footnotes: string[] = [];
  const regex = /data-footnote="([^"]*)"/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) footnotes.push(match[1]);
  if (footnotes.length === 0) return html;

  const items = footnotes
    .map(
      (note, index) =>
        `<div class="footnote-item"><sup>[${index + 1}]</sup> ${note}</div>`,
    )
    .join("");

  return `${html}<div class="footnote-section"><div class="footnote-section-title">notes</div>${items}</div>`;
}

export function prepareArticleHtml(html: string): string {
  return indexHeadings(appendFootnoteSection(html)).replace(/<pre(?=[\s>])(?![^>]*\stabindex\s*=)/gi, '<pre tabindex="0"');
}

export default function ArticleContent({
  className,
  dir,
  html,
}: ArticleContentProps) {
  return (
    <div
      id="article-content"
      className={["wiki-content", className].filter(Boolean).join(" ")}
      dir={dir}
      dangerouslySetInnerHTML={{ __html: prepareArticleHtml(html) }}
    />
  );
}
