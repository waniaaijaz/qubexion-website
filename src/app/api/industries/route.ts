import { getIndustries } from "@/lib/content/repo";
import { ok } from "@/lib/server/api";

// Published industries only (same data as the website).
export async function GET() {
  return ok(await getIndustries(), undefined, { headers: { "Cache-Control": "public, max-age=300" } });
}
