// Runs against the database in DATABASE_URL: the built-in content import is complete and repeatable.
import { afterAll, describe, expect, it } from "vitest";
import { db } from "@/lib/server/db";
import { importBuiltInContent } from "@/lib/content/import";
import { services } from "@/content/services";

describe.skipIf(!process.env.DATABASE_URL)("content import", () => {
  afterAll(async () => { await db().$disconnect(); });
  it("imports once and never overwrites edits", async () => {
    await importBuiltInContent(db());
    expect(await db().service.count({ where: { slug: { in: services.map((s) => s.slug) } } })).toBe(services.length);
    const s = await db().service.findUniqueOrThrow({ where: { slug: services[0].slug } });
    await db().service.update({ where: { id: s.id }, data: { title: "Edited title" } });
    const again = await importBuiltInContent(db());
    expect(again.services).toBe(0);
    expect((await db().service.findUniqueOrThrow({ where: { id: s.id } })).title).toBe("Edited title");
    await db().service.update({ where: { id: s.id }, data: { title: s.title } });
  });
});
