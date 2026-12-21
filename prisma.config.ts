import "dotenv/config";
import { defineConfig } from "prisma/config";

// The URL is optional here so `prisma generate` (run on every install) works without a database.
// Migrations prefer the direct connection Neon provides as DATABASE_URL_UNPOOLED.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
});
