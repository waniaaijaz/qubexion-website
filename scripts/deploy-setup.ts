// Runs before `next build` on Vercel (the "vercel-build" script), so a deploy needs no terminal:
// 1. applies database migrations, 2. creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if that user
// does not exist yet. An existing user is never changed, so a password set later in the admin stays.
import "dotenv/config";
import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) {
    console.log("[setup] DATABASE_URL is not set: skipping migrations and admin setup.");
    return;
  }
  // Migrations need a direct (unpooled) connection; Neon on Vercel provides DATABASE_URL_UNPOOLED.
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12) throw new Error("[setup] ADMIN_PASSWORD must be at least 12 characters.");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    if (await prisma.user.findUnique({ where: { email } })) {
      console.log("[setup] Admin already exists, left unchanged. You can remove ADMIN_PASSWORD now.");
      return;
    }
    const user = await prisma.user.create({ data: { id: randomUUID(), email, name: process.env.ADMIN_NAME || "Admin", role: "admin", emailVerified: true } });
    await prisma.account.create({ data: { id: randomUUID(), userId: user.id, accountId: user.id, providerId: "credential", password: await hashPassword(password) } });
    console.log(`[setup] First admin created: ${email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
