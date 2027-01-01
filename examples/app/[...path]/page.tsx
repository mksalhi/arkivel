import { notFound } from "next/navigation";
import Article, { generateMetadata as articleMetadata } from "@/app/articles/[slug]/page";
import ArticleLayout from "@/app/articles/[slug]/layout";
import History from "@/app/articles/[slug]/history/page";
import Attribution from "@/app/articles/[slug]/blame/page";
import Categories from "@/app/categories/page";
import Category from "@/app/categories/[slug]/page";
import Tags from "@/app/tags/page";
import Tag from "@/app/tags/[slug]/page";
import RecentChanges from "@/app/recent-changes/page";
import Collections from "@/app/collections/page";
import CollectionItem from "@/app/collections/[slug]/items/[id]/page";
import { CollectionViewPage } from "@/components/collections/CollectionViewPage";
import Graph from "../graph";
import Handbook from "@/components/documentation/DocumentationHome";
import Discover from "@/components/media/pages/DiscoverPage";
import Item from "@/components/media/pages/ItemPage";
import Mood from "@/components/media/pages/MoodPage";
import { getDocumentationIndex } from "@/documentation/queries";
import { CATALOG } from "@/modules/media/catalog";
import { toMediaType } from "@/media/convert";
import { getEnabledModules } from "@/modules/enabled";
import { preset } from "@/presets";
import prisma from "@/lib/prisma";
import Directory from "../directory";
import About from "../about";

type Route = { params: Promise<{ path: string[] }> };

export async function generateStaticParams() {
  const paths = [["login"], ["search"]];
  if (preset.shell === "media") {
    paths.push(["mood"], ["import"], ...CATALOG.map(title => ["item", String(title.id)]));
  } else {
    const modules = await getEnabledModules();
    paths.push(["articles"], ["tags"], ["categories"], ["recent-changes"]);
    if (modules.includes("graph")) paths.push(["graph"]);
    for (const { slug } of await prisma.article.findMany({ select: { slug: true } })) {
      paths.push(["articles", slug], ["articles", slug, "history"], ["articles", slug, "blame"]);
    }
    for (const { slug } of await prisma.category.findMany()) paths.push(["categories", slug]);
    for (const { slug } of await prisma.tag.findMany()) paths.push(["tags", slug]);
    if (preset.shell === "docs") {
      for (const version of (await getDocumentationIndex()).versions) paths.push(["handbook", version]);
    }
    if (modules.includes("collections")) {
      paths.push(["collections"]);
      for (const { slug, views, items } of await prisma.collection.findMany({
        select: { slug: true, views: { select: { slug: true } }, items: { select: { id: true } } },
      })) {
        paths.push(["collections", slug]);
        for (const view of views) paths.push(["collections", slug, view.slug]);
        for (const item of items) paths.push(["collections", slug, "items", item.id]);
      }
    }
  }
  return paths.map(path => ({ path }));
}

export async function generateMetadata({ params }: Route) {
  const { path: [section, slug, view] } = await params;
  if (section === "articles" && slug && !view) return articleMetadata({ params: Promise.resolve({ slug }) });
  return { title: (view ?? slug ?? section).replaceAll("-", " ") };
}

export default async function PublicPage({ params }: Route) {
  const { path: [section, slug, view, id] } = await params;
  const page = Promise.resolve({ slug });
  switch (section) {
    case "search": return preset.shell === "media" ? <Discover /> : <Directory search />;
    case "articles":
      if (!slug) return <Directory />;
      if (view === "history") return <ArticleLayout params={page}><History params={page} /></ArticleLayout>;
      if (view === "blame") return <ArticleLayout params={page}><Attribution params={page} /></ArticleLayout>;
      return <Article params={page} />;
    case "categories": return slug ? <Category params={page} /> : <Categories />;
    case "tags": return slug ? <Tag params={page} /> : <Tags />;
    case "recent-changes": return <RecentChanges />;
    case "graph": return <Graph />;
    case "handbook": return <Handbook version={slug} />;
    case "collections":
      if (!slug) return <Collections />;
      if (id) return <CollectionItem params={Promise.resolve({ slug, id })} />;
      return <CollectionViewPage slug={slug} viewSlug={view} />;
    case "item": {
      const title = CATALOG.find(entry => String(entry.id) === slug);
      if (!title) notFound();
      return <Item id={slug} type={toMediaType(title.media)} />;
    }
    case "mood": return <Mood />;
    case "import":
    case "login": return <About />;
    default: notFound();
  }
}
