import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One Prisma client per server process (kept on globalThis so dev reloads do not open new pools).
const g = globalThis as unknown as { prisma?: PrismaClient };

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

export function db(): PrismaClient {
  if (!g.prisma) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    g.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  }
  return g.prisma;
}
