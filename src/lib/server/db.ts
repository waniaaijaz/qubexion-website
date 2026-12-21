import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One Prisma client per server process (kept on globalThis so dev reloads do not open new pools).
const g = globalThis as unknown as { prisma?: PrismaClient };

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

export function db(): PrismaClient {
  if (!g.prisma) {
    // Creating the client does not connect, so the app can build without a database (for example a first
    // deploy before the database is added). Callers check dbConfigured(); a query without a URL fails loudly.
    g.prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL || "postgresql://not-configured.invalid/none" }) });
  }
  return g.prisma;
}
