import { getSearchIndex } from "@/lib/content";

// Written once at build time and served as a static file (see lib/search.ts).
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await getSearchIndex());
}
