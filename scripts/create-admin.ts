// Creates or updates an admin user. Run: npm run admin:create -- you@company.com "a long password" "Your Name"
// The password is hashed with Better Auth's own hasher, so normal sign-in works.
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const [email, password, name = "Admin"] = process.argv.slice(2);
  if (!email || !password) throw new Error('Usage: npm run admin:create -- <email> "<password>" ["Name"]');
  if (password.length < 12) throw new Error("Use a password of at least 12 characters.");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  const hash = await hashPassword(password);
  const lower = email.toLowerCase();
  const user = await prisma.user.upsert({
    where: { email: lower },
    update: { role: "admin", name },
    create: { id: randomUUID(), email: lower, name, role: "admin", emailVerified: true },
  });
  const acc = await prisma.account.findFirst({ where: { userId: user.id, providerId: "credential" } });
  if (acc) await prisma.account.update({ where: { id: acc.id }, data: { password: hash } });
  else await prisma.account.create({ data: { id: randomUUID(), userId: user.id, accountId: user.id, providerId: "credential", password: hash } });
  console.log(`Admin ready: ${lower}`);
  await prisma.$disconnect();
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
