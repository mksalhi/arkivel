import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/article-search";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const requestedLimit = Number.parseInt(request.nextUrl.searchParams.get("limit") ?? "", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : undefined;
  return NextResponse.json({ results: await searchArticles(query, limit) });
}
