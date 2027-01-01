import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArticleContent, { prepareArticleHtml } from "./ArticleContent";

const html = '<h2>Core notes</h2><span class="footnote-ref" data-footnote="durable note"></span>';

describe("ArticleContent", () => {
  it("includes footnotes in the reader and preserves text direction", () => {
    const output = renderToStaticMarkup(
      <ArticleContent className="article-reader-content" dir="rtl" html={html} />,
    );

    expect(output).toContain('id="article-content"');
    expect(output).toContain('class="wiki-content article-reader-content"');
    expect(output).toContain('dir="rtl"');
    expect(output).toContain('<h2 id="core-notes">Core notes</h2>');
    const article = document.createElement("article");
    article.innerHTML = output;
    expect(article.querySelector(".footnote-item")?.textContent).toBe("[1] durable note");
  });

  it("assigns stable anchors to repeated and non-Latin headings", () => {
    const body = '<h2 id="intro">Welcome</h2><h2>قبل الشروق</h2><h3>قبل الشروق</h3>';
    const article = document.createElement("article");
    article.innerHTML = renderToStaticMarkup(<ArticleContent html={body} />);
    const anchors = Array.from(article.querySelectorAll("h2, h3"), heading => `#${heading.id}`);
    expect(anchors).toEqual(["#intro", "#قبل-الشروق", "#قبل-الشروق-2"]);
  });

  it("only adds heading ids when content has no footnotes", () => {
    expect(prepareArticleHtml("<h3>Plain section</h3><p>body</p>"))
      .toBe('<h3 id="plain-section">Plain section</h3><p>body</p>');
  });
});
