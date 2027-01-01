"use client";

import Image from "next/image";
import Link from "next/link";
import { useSkin } from "@/components/SkinContext";
import { BookCover, PageHeader } from "@/components/ui";
import { plural } from "@/lib/utils";

type Space = { slug: string; name: string; coverImage: string | null };
type CountedSpace = Space & { _count: { articles: number }; children?: SpaceNode[] };
export type SpaceNode = CountedSpace & {
  id: string;
  description: string | null;
};

export function SpaceLink({ space }: { space: CountedSpace }) {
  const caption = !space._count.articles && space.children?.length
    ? plural(space.children.length, "subspace", "subspaces")
    : plural(space._count.articles, "page", "pages");
  return (
    <Link href={`/categories/${space.slug}`} aria-label={`${space.name} · ${caption}`} title={space.name}>
      <BookCover title={space.name} slug={space.slug} image={space.coverImage} caption={caption} />
    </Link>
  );
}

export function SpaceHeader({ space }: { space: Space & { description: string | null } }) {
  const folio = useSkin() === "folio";
  return (
    <div className="space-intro">
      {folio ? <BookCover title={space.name} slug={space.slug} image={space.coverImage} /> : space.coverImage && (
        <div className="space-banner">
          <Image src={space.coverImage} alt={`${space.name} banner`} fill unoptimized />
        </div>
      )}
      <PageHeader title={space.name} description={space.description} />
    </div>
  );
}

export default function SpaceDirectory({ spaces }: { spaces: SpaceNode[] }) {
  const folio = useSkin() === "folio";
  return (
    <div className={folio ? "space-directory" : "category-tree"}>
      {spaces.map(space => <DirectoryEntry key={space.id} space={space} folio={folio} />)}
    </div>
  );
}

function DirectoryEntry({ space, folio, parent, depth = 0 }: {
  space: SpaceNode; folio: boolean; parent?: string; depth?: number;
}) {
  return (
    <>
      {folio ? (
        <div>
          <SpaceLink space={space} />
          {parent && <span>In {parent}</span>}
          {space.description && <p>{space.description}</p>}
        </div>
      ) : (
        <div className="category-tree-row" style={{ paddingInlineStart: `${depth * 1.15 + 0.65}rem` }}>
          {depth > 0 && <span className="category-tree-depth" aria-hidden />}
          <Link href={`/categories/${space.slug}`} className="category-tree-title">{space.name}</Link>
          <span className="category-tree-count">({plural(space._count.articles, "page", "pages")})</span>
          {space.description && <span className="category-tree-description">{space.description}</span>}
        </div>
      )}
      {space.children?.map(child => (
        <DirectoryEntry key={child.id} space={child} parent={space.name} depth={depth + 1} folio={folio} />
      ))}
    </>
  );
}
