import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { getInfoboxSchema, type InfoboxFieldDef } from "@/lib/infobox-schema";
import { generateSlug, formatDate } from "@/lib/utils";

type Category = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children?: Category[];
};

type Tag = { id: string; name: string; slug: string };

type Props = {
  title: string;
  coverImage: string | null;
  coverFocalX?: number | null;
  coverFocalY?: number | null;
  category: Category | null;
  tags: Tag[];
  infobox: Prisma.JsonValue;
  allCategories: Category[];
  createdAt: Date;
  updatedAt: Date;
};

/** Flatten a nested category tree into a flat array */
function flattenCategories(cats: Category[]): Category[] {
  const result: Category[] = [];
  function walk(list: Category[]) {
    for (const c of list) {
      result.push({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId });
      if (c.children) walk(c.children);
    }
  }
  walk(cats);
  return result;
}

export default function InfoboxDisplay({
  title,
  coverImage,
  coverFocalX,
  coverFocalY,
  category,
  tags,
  infobox,
  allCategories,
  createdAt,
  updatedAt,
}: Props) {
  const flat = flattenCategories(allCategories);
  const schema = category ? getInfoboxSchema(category.slug, flat) : null;

  const fields = infobox && typeof infobox === "object" && !Array.isArray(infobox) ? infobox : null;

  return (
    <div className="wiki-infobox">
      <div className="wiki-infobox-header">{title}</div>

      {coverImage && (
        <div className="wiki-infobox-image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt={title}
            style={{ objectPosition: `${coverFocalX ?? 50}% ${coverFocalY ?? 50}%` }}
          />
        </div>
      )}

      <dl>
        {schema?.fields.map((field) => {
          const value = fields?.[field.key];
          if (typeof value !== "string" || !value.trim()) return null;
          return (
            <div key={field.key} className="wiki-infobox-row">
              <dt className="wiki-infobox-label">{field.label}</dt>
              <dd className="wiki-infobox-value">
                <FieldValue field={field} value={value} />
              </dd>
            </div>
          );
        })}
        {category && (
          <div className="wiki-infobox-row">
            <dt className="wiki-infobox-label">space</dt>
            <dd className="wiki-infobox-value">
              <Link href={`/categories/${category.slug}`}>{category.name}</Link>
            </dd>
          </div>
        )}
        {tags.length > 0 && (
          <div className="wiki-infobox-row">
            <dt className="wiki-infobox-label">tags</dt>
            <dd className="wiki-infobox-value">
              {tags.map((tag, i) => (
                <span key={tag.id}>
                  {i > 0 && ", "}
                  <Link href={`/tags/${tag.slug}`}>{tag.name}</Link>
                </span>
              ))}
            </dd>
          </div>
        )}
        <div className="wiki-infobox-row">
          <dt className="wiki-infobox-label">created</dt>
          <dd className="wiki-infobox-value"><time dateTime={createdAt.toISOString()}>{formatDate(createdAt)}</time></dd>
        </div>
        <div className="wiki-infobox-row">
          <dt className="wiki-infobox-label">updated</dt>
          <dd className="wiki-infobox-value"><time dateTime={updatedAt.toISOString()}>{formatDate(updatedAt)}</time></dd>
        </div>
      </dl>
    </div>
  );
}

function FieldValue({ field, value }: { field: InfoboxFieldDef; value: string }) {
  if (field.type === "wikilink") {
    const slug = generateSlug(value);
    return <Link href={`/articles/${slug}`}>{value}</Link>;
  }
  if (field.type === "list") {
    const items = value.split(",").map((s) => s.trim()).filter(Boolean);
    return <>{items.join(", ")}</>;
  }
  return <>{value}</>;
}
