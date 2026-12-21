"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/lib/server/db";
import { actorOf, requireAdmin } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";

export type UserResult = { ok: boolean; error?: string };

const newUser = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(120),
  email: z.email("Enter a valid email.").max(200).transform((e) => e.toLowerCase()),
  role: z.enum(["admin", "editor"]),
  password: z.string().min(12, "The temporary password must be at least 12 characters.").max(200),
});

// Admins create accounts with a temporary password and share it privately.
// The person can then change it in Account, or use "Forgot password".
export async function createUser(_p: UserResult | null, f: FormData): Promise<UserResult> {
  const s = await requireAdmin("users.manage");
  const p = newUser.safeParse({ name: f.get("name"), email: f.get("email"), role: f.get("role"), password: f.get("password") });
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (await db().user.findUnique({ where: { email: p.data.email }, select: { id: true } })) return { ok: false, error: "A user with this email already exists." };
  const id = randomUUID();
  await db().user.create({ data: { id, name: p.data.name, email: p.data.email, role: p.data.role, emailVerified: true, accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(p.data.password) } } } });
  await audit(actorOf(s), "user.create", "user", id, { role: p.data.role });
  revalidatePath("/admin/users");
  return { ok: true };
}

async function adminCount() {
  return db().user.count({ where: { role: "admin" } });
}

export async function setRole(userId: string, f: FormData) {
  const s = await requireAdmin("users.manage");
  const role = z.enum(["admin", "editor"]).safeParse(f.get("role"));
  if (!role.success) return;
  const u = await db().user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!u || u.role === role.data) return;
  // Never leave the site without an admin.
  if (u.role === "admin" && (await adminCount()) <= 1) return;
  await db().user.update({ where: { id: userId }, data: { role: role.data } });
  await db().session.deleteMany({ where: { userId } }); // new role applies from their next sign-in
  await audit(actorOf(s), "user.role", "user", userId, { from: u.role, to: role.data });
  revalidatePath("/admin/users");
}

export async function revokeSessions(userId: string) {
  const s = await requireAdmin("users.manage");
  const n = await db().session.deleteMany({ where: { userId } });
  await audit(actorOf(s), "user.sessions.revoke", "user", userId, { count: n.count });
  revalidatePath("/admin/users");
}

export async function deleteUser(userId: string) {
  const s = await requireAdmin("users.manage");
  if (userId === s.user.id) return;
  const u = await db().user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!u) return;
  if (u.role === "admin" && (await adminCount()) <= 1) return;
  // Their notes, history and audit rows stay, shown as "Deleted user".
  await db().user.delete({ where: { id: userId } });
  await audit(actorOf(s), "user.delete", "user", userId);
  revalidatePath("/admin/users");
}
