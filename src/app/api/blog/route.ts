import { getPosts } from "@/lib/content/repo";
import { ok } from "@/lib/server/api";

// Published articles only. ?q= search, ?category=, ?tag=, ?page= (20 per page).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") ?? "").toLowerCase().slice(0, 100);
  const cat = u.searchParams.get("category"), tag = u.searchParams.get("tag");
  const page = Math.max(1, Number(u.searchParams.get("page")) || 1);
  const all = (await getPosts()).filter((p) => (!cat || p.category === cat) && (!tag || p.tags.includes(tag)) && (!q || `${p.title} ${p.excerpt} ${p.body}`.toLowerCase().includes(q)));
  return ok(all.slice((page - 1) * 20, page * 20), { total: all.length, page, per: 20 }, { headers: { "Cache-Control": "public, max-age=300" } });
}
