import { articleBlame } from "@/lib/article-blame";

export const dynamic = "force-dynamic";

/** Find the earliest recorded revision and author for each paragraph on a page. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const paragraphs = await articleBlame(await params);
  return paragraphs ? Response.json(paragraphs) : Response.json({ error: "Not found" }, { status: 404 });
}
