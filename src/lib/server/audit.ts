import "server-only";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";

type Actor = { id: string; email: string } | null;

// Writes one audit row. Never pass passwords, tokens or the content of inquiries in `meta`.
// An audit failure is logged but does not stop the action it records.
export async function audit(actor: Actor, action: string, entity: string, entityId?: string | null, meta?: Prisma.InputJsonValue, ipHash?: string | null) {
  try {
    await db().auditLog.create({ data: { actorId: actor?.id ?? null, actorEmail: actor?.email ?? null, action, entity, entityId: entityId ?? null, meta, ipHash: ipHash ?? null } });
  } catch (e) {
    console.error("[audit] write failed", action, entity, e);
  }
}
