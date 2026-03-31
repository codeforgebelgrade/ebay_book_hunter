import { NextResponse } from "next/server";
import { searchBooks, type SearchPayload } from "@/lib/book-search";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let payload: SearchPayload;

  try {
    payload = (await request.json()) as SearchPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  try {
    const result = await searchBooks(payload);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
