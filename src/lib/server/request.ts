import "server-only";
import { createHash } from "node:crypto";

// Client IP from the proxy headers. Only a salted hash is stored, never the raw address.
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export function hashIp(ip: string): string {
  const salt = process.env.BETTER_AUTH_SECRET ?? "qubexion";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
