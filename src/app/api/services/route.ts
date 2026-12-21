import { getServices } from "@/lib/content/repo";
import { ok } from "@/lib/server/api";

// Published services only (same data as the website).
export async function GET() {
  return ok(await getServices(), undefined, { headers: { "Cache-Control": "public, max-age=300" } });
}
