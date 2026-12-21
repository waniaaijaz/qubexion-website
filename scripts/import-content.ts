// Copies the built-in pages content into the database so it can be edited in /admin.
// Run once after the first migration: npm run content:import
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { importBuiltInContent } from "../src/lib/content/import";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
importBuiltInContent(prisma)
  .then((r) => console.log("Imported:", r))
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
