import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { isStatus } from "@/lib/leads";

// Filter used by the inquiries table and the CSV export. Spam and archived leads are hidden unless asked for.
export function leadWhere(status: string, q: string): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = isStatus(status) ? { status } : { status: { notIn: ["SPAM", "ARCHIVED"] } };
  const term = q.trim().slice(0, 100);
  if (term) where.OR = (["fullName", "email", "company", "description"] as const).map((f) => ({ [f]: { contains: term, mode: "insensitive" as const } }));
  return where;
}
