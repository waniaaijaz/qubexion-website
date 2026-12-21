// Runs the real /api/leads handler against the database in DATABASE_URL.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/leads/route";
import { db } from "@/lib/server/db";

const lead = {
  fullName: "Api Test", email: "API@Example.com", country: "Pakistan", service: "Web development", industry: "Healthcare",
  description: "We need a booking system for three clinics with reminders.", kind: "New project", budget: "Not sure yet",
  timeline: "Within 3 months", consent: true, website: "",
};
let n = 0;
const send = (body: unknown, ip = `10.0.0.${++n}`) =>
  POST(new Request("http://localhost/api/leads", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: typeof body === "string" ? body : JSON.stringify(body) }));

describe.skipIf(!process.env.DATABASE_URL)("POST /api/leads", () => {
  beforeEach(async () => { await db().lead.deleteMany({ where: { email: { endsWith: "@example.com" }, fullName: { startsWith: "Api" } } }); await db().throttle.deleteMany(); });
  afterAll(async () => { await db().lead.deleteMany({ where: { fullName: { startsWith: "Api" } } }); await db().$disconnect(); });

  it("saves a valid inquiry with an audit event", async () => {
    const res = await send(lead);
    expect(res.status).toBe(201);
    const { id } = await res.json();
    const row = await db().lead.findUniqueOrThrow({ where: { id }, include: { events: true } });
    expect(row.status).toBe("NEW");
    expect(row.email).toBe("api@example.com");
    expect(row.ipHash).toMatch(/^[a-f0-9]{32}$/);
    expect(row.events.map((e) => e.type)).toEqual(["created"]);
  });

  it("rejects invalid input with 422 and stores nothing", async () => {
    const res = await send({ ...lead, fullName: "Api Bad", email: "nope" });
    expect(res.status).toBe(422);
    expect(await db().lead.count({ where: { fullName: "Api Bad" } })).toBe(0);
  });

  it("rejects broken JSON", async () => expect((await send("{oops")).status).toBe(400));

  it("stores honeypot hits as spam but answers like a normal save", async () => {
    const res = await send({ ...lead, fullName: "Api Bot", website: "http://spam.test" });
    expect(res.status).toBe(201);
    expect((await db().lead.findFirstOrThrow({ where: { fullName: "Api Bot" } })).status).toBe("SPAM");
  });

  it("rate limits one address after 5 inquiries in 10 minutes", async () => {
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await send(lead, "10.9.9.9")).status);
    expect(codes).toEqual([201, 201, 201, 201, 201, 429]);
  });
});

describe.skipIf(!process.env.DATABASE_URL)("POST /api/leads duplicates", () => {
  afterAll(async () => { await db().lead.deleteMany({ where: { fullName: "Api Twice" } }); });
  it("returns the first inquiry for a repeated idempotency key", async () => {
    const key = crypto.randomUUID();
    const a = await send({ ...lead, fullName: "Api Twice", idempotencyKey: key });
    const b = await send({ ...lead, fullName: "Api Twice", idempotencyKey: key });
    expect(a.status).toBe(201);
    expect(b.status).toBe(200);
    expect((await a.json()).id).toBe((await b.json()).id);
    expect(await db().lead.count({ where: { fullName: "Api Twice" } })).toBe(1);
  });
});
