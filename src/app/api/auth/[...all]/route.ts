import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { dbConfigured } from "@/lib/server/db";

const off = () => NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

async function handler(req: Request) {
  if (!dbConfigured() || !process.env.BETTER_AUTH_SECRET) return off();
  const { auth } = await import("@/lib/server/auth");
  const h = toNextJsHandler(auth);
  return req.method === "GET" ? h.GET(req) : h.POST(req);
}

export { handler as GET, handler as POST };
