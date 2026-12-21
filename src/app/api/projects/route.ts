import { getProjects } from "@/lib/content/repo";
import { ok } from "@/lib/server/api";

// Published projects only (same data as the website).
export async function GET() {
  return ok(await getProjects(), undefined, { headers: { "Cache-Control": "public, max-age=300" } });
}
