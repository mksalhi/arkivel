import { marked } from "marked";
import prisma from "@/lib/prisma";
import { generateSlug } from "@/lib/utils";
import type { CollectionDTO } from "@/modules/collections/model";
import { createItem, getCollectionBySlug, updateView, type ItemInput } from "@/modules/collections/queries";
import { markEpisodes, readLibrary } from "@/media/library";
import { preset } from "@/presets";
import { applyPreset, getSetup } from "@/presets/setup";
import { documentation } from "./data/docs";
import { books, errands, notes } from "./data/notes";
import type { Page } from "./data/page";
import { courses, coursework, study } from "./data/study";
import { launch, team } from "./data/team";
import { wiki } from "./data/wiki";
import { snapshot } from "./snapshot";

function day(offset: number) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

async function collection(slug: string, description?: string) {
  if (description) await prisma.collection.update({ where: { slug }, data: { description } });
  const row = await getCollectionBySlug(slug);
  if (!row) throw new Error(`Missing collection: ${slug}`);
  return row;
}

async function exampleItem(target: CollectionDTO, input: ItemInput, key?: string) {
  const { id, title } = await createItem(target, input);
  return prisma.collectionItem.update({ where: { id }, data: { id: generateSlug(key ?? title) } });
}

async function publish(pages: Page[]) {
  const ids = new Map<string, string>();
  const docs = preset.id === "docs" ? await collection("documentation") : null;
  for (const [index, { title, space, tags, excerpt, body, version }] of pages.entries()) {
    const slug = generateSlug(version ? `${version} ${title}` : title);
    const markdown = body.replace(/\[\[([^\]]+)\]\]/g, (_, target: string) => {
      if (!pages.some(page => page.title === target)) throw new Error(`Unknown page: ${target}`);
      return `<a href="/articles/${generateSlug(target)}" class="wiki-link" data-wiki-link="${target}">${target}</a>`;
    });
    const content = marked.parse(markdown, { async: false });
    const updatedAt = new Date(Date.now() - (index * 19 + 1) * 3600000);
    const article = await prisma.article.create({ data: {
      title, slug, excerpt, content, updatedAt, createdAt: updatedAt,
      category: { connectOrCreate: { where: { name: space }, create: { name: space, slug: generateSlug(space) } } },
      tags: { create: tags.map(name => ({ tag: { connectOrCreate: {
        where: { name }, create: { name, slug: generateSlug(name) },
      } } })) },
    } });
    ids.set(title, article.id);
    if (docs) await exampleItem(docs, {
      title, articleId: article.id, properties: { version, section: space, key: generateSlug(title), order: index },
    }, slug);
  }
  return ids;
}

async function seed() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.hostname !== "127.0.0.1" || !url.pathname.startsWith("/ark_")) {
    throw new Error("Use a disposable local ark_* database for examples.");
  }
  if (await prisma.user.count() || await prisma.article.count() || await prisma.collection.count()) {
    throw new Error("Use an empty database for each example.");
  }

  const setup = await getSetup();
  await applyPreset(preset, setup.previews.find(page => page.id === preset.id), preset.id === "media");
  switch (preset.id) {
    case "wiki":
      await publish(wiki);
      break;
    case "docs":
      await publish(documentation());
      break;
    case "media": {
      const { items } = await readLibrary();
      for (const [title, count] of [["The Bear", 5], ["Severance", 3]] as const) {
        const series = items.find(item => item.title === title);
        if (!series) throw new Error(`Missing series: ${title}`);
        await markEpisodes(series.id, Array.from({ length: count }, (_, i) => ({
          season_number: 1, episode_number: i + 1, watched_at: `${day(i - count)}T20:00:00Z`,
        })));
      }
      break;
    }
    case "notes-and-tasks": {
      const ids = await publish(notes);
      const tasks = await collection("tasks", "Paper, ink and pickups for the print fair.");
      const reading = await collection("reading-list", "Books on landscape, observation and the book arts.");
      for (const [title, status, priority, offset, notes] of errands) {
        await exampleItem(tasks, { title, properties: { status, priority, due: day(offset), notes } });
      }
      for (const [title, author, status, rating] of books) {
        await exampleItem(reading, { title, articleId: ids.get(title), properties: { author, status, rating: rating ?? null } });
      }
      break;
    }
    case "course-workspace": {
      const ids = await publish(study);
      const classes = await collection("courses", "Spring 2027 · Meeting times, rooms and course notes.");
      const work = await collection("coursework", "Spring 2027 · Deadlines across four courses, from the bike count to the night bus map.");
      for (const row of [classes, work]) {
        const table = row.views.find(view => view.kind === "table");
        if (table) await updateView(row, table.id, {
          config: { ...table.config, visible: table.config.visible.map(key => key === "source_url" ? "notes" : key) },
        });
      }
      const subjects = new Map<string, string>();
      for (const [code, title, notes, page] of courses) {
        const item = await exampleItem(classes, { title, articleId: ids.get(page), properties: { code, term: "Spring 2027", notes } });
        subjects.set(code, item.id);
      }
      for (const [code, title, kind, status, offset, priority, notes] of coursework) {
        const course = subjects.get(code);
        if (!course) throw new Error(`Unknown course: ${code}`);
        await exampleItem(work, { title, properties: { kind, status, course: [course], due: day(offset), priority, notes } });
      }
      break;
    }
    case "team-knowledge-base": {
      await publish(team);
      const tasks = await collection("tasks", "North Pier · Getting the departure board ready for the next morning ferry.");
      for (const name of new Set(launch.map(row => row[4]))) {
        const username = name.toLowerCase();
        await prisma.user.create({ data: {
          id: username, username, displayName: name, email: `${username}@example.invalid`, passwordHash: "!",
        } });
      }
      for (const [title, status, priority, offset, owner, notes] of launch) {
        await exampleItem(tasks, { title, properties: { status, priority, due: day(offset), assignee: owner.toLowerCase(), notes } });
      }
      break;
    }
  }
  await snapshot();
  console.log(preset.id, await prisma.article.count(), "pages,", await prisma.collectionItem.count(), "items");
}

seed().finally(() => prisma.$disconnect());
