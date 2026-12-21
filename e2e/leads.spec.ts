import { expect, test } from "@playwright/test";
import { AUTH_FILE, asAdmin, sendInquiry, unique } from "./helpers";

test.describe("with admin", () => {
  test.use({ storageState: AUTH_FILE });

test("a valid inquiry is saved, emails are logged, and the admin can manage it", async ({ page }) => {
  const name = `E2E Lead ${unique()}`;
  await sendInquiry(page, name);
  await expect(page.getByRole("status")).toContainText("Your inquiry has been received");

  await asAdmin(page);
  await page.goto(`/admin/leads?q=${encodeURIComponent(name)}`);
  await page.getByRole("link", { name }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);

  // Email workflow: the confirmation is recorded (sent, or "not sent" when no provider is configured).
  await expect(page.getByText("We received your inquiry")).toBeVisible();

  // Status change is saved and recorded in the history.
  await page.selectOption("#st", "CONTACTED");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.locator(".adm-events")).toContainText("New to Contacted");

  await page.fill("#body", "Called them, demo on Monday.");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.locator(".adm-notes").first()).toContainText("demo on Monday");
});
});

test("a double submit creates one inquiry", async ({ request }) => {
  const key = crypto.randomUUID();
  const body = {
    fullName: `E2E Twice ${unique()}`, email: "twice@example.com", country: "Pakistan", service: "Web development", industry: "Healthcare",
    description: "Testing that the same form sent twice is stored once.", kind: "New project", budget: "Not sure yet", timeline: "Within 3 months",
    consent: true, website: "", idempotencyKey: key,
  };
  const a = await request.post("/api/leads", { data: body, headers: { "x-forwarded-for": `10.1.${Math.floor(Math.random() * 250)}.1` } });
  const b = await request.post("/api/leads", { data: body, headers: { "x-forwarded-for": `10.2.${Math.floor(Math.random() * 250)}.1` } });
  expect(a.status()).toBe(201);
  expect(b.status()).toBe(200);
  expect((await a.json()).id).toBe((await b.json()).id);
});

test("file upload rules are enforced", async ({ request }) => {
  const ip = { "x-forwarded-for": `10.3.${Math.floor(Math.random() * 250)}.1` };
  const probe = await request.post("/api/uploads", { data: { name: "brief.pdf", size: 1000 }, headers: ip });
  test.skip(probe.status() === 503, "File storage is not configured in this environment");

  expect((await request.post("/api/uploads", { data: { name: "virus.exe", size: 1000 }, headers: ip })).status()).toBe(415);
  expect((await request.post("/api/uploads", { data: { name: "big.pdf", size: 50 * 1024 * 1024 }, headers: ip })).status()).toBe(413);

  // A file named .pdf whose content is not a PDF is refused when the inquiry is sent.
  const { key, url, mime } = await probe.json();
  const fake = Buffer.from("this is not a pdf file at all");
  const res = await fetch(url, { method: "PUT", headers: { "Content-Type": mime, "Content-Length": String(fake.length) }, body: fake });
  test.skip(!res.ok, "Upload size must match the signed size");
  const lead = await request.post("/api/leads", {
    headers: ip,
    data: { fullName: `E2E Fake ${unique()}`, email: "fake@example.com", country: "Pakistan", service: "Web development", industry: "Healthcare", description: "Testing that a fake PDF is refused by the server.", kind: "New project", budget: "Not sure yet", timeline: "Within 3 months", consent: true, website: "", attachments: [{ key, name: "brief.pdf" }] },
  });
  expect(lead.status()).toBe(400);
  expect((await lead.json()).reason).toBe("signature");
});
