import { execFileSync } from "node:child_process";
import { posix } from "node:path";
import { generateSlug } from "@/lib/utils";
import type { Page } from "./page";

const guides = [
  ["Get started", "Install Arkivel", "Run the app and PostgreSQL with Docker Compose.", "deploy/docker/README.md", "README.md"],
  ["Get started", "Create the first owner", "Set up sign-in, registration and member access.", "docs/authentication.md"],
  ["Configure", "Modules and collections", "Choose what the instance includes and how to organize its data.", "docs/modules-and-collections.md"],
  ["Configure", "Versioned documentation", "Publish a handbook with sections and a version switcher.", "docs/documentation-mode.md"],
  ["Operate", "Storage and backups", "Keep the instance private and recover pages and uploads.", "docs/private-self-hosting.md"],
  ["Operate", "Deployment targets", "Run Arkivel on a server or a managed host.", "deploy/README.md", null],
  ["Develop", "Read API", "Look up articles, categories and tags through the v1 API.", "docs/api.md", "docs/api-v1-migration.md"],
  ["Develop", "UI components", "Build a page with the same controls as the reader.", "docs/ui.md", null],
  ["Develop", "Architecture", "Follow a request from the interface to PostgreSQL.", "docs/architecture.md", null],
] as const;

export function documentation(): Page[] {
  return ["v2.0.0", "v1.1.0"].flatMap(version => {
    const paths = guides.map(([, , , path, oldPath]) =>
      version === "v1.1.0" && oldPath !== undefined ? oldPath : path);
    return guides.flatMap(([space, title, excerpt], index) => {
      const path = paths[index];
      if (!path) return [];
      const source = `https://github.com/mksalhi/arkivel/blob/${version}/`;
      const text = execFileSync("git", ["show", `${version}:${path}`], { encoding: "utf8" });
      const body = text.replace(/^# .*\n/, "").replaceAll("github.com/mohammed-alsalhi/arkivel", "github.com/mksalhi/arkivel")
        .replace(/\]\(([^)]+)\)/g, (match, href: string) => {
          if (href === "folio-reader.jpg") return "](/folio-reader.jpg)";
          if (/^https?:/.test(href)) return match;
          const file = posix.join(posix.dirname(path), href.split("#")[0]);
          const target = guides.find((_, i) => paths[i] === file);
          return target && !href.includes("#")
            ? `](/articles/${generateSlug(version + " " + target[1])})`
            : `](${new URL(href, source + path).href})`;
        });
      return [{ version, title, space, excerpt, tags: [version], body: body + `\n\n[View source on GitHub](${source}${path})` }];
    });
  });
}
