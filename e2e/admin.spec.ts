import { expect, test } from "@playwright/test";
import { ADMIN, AUTH_FILE, asAdmin, unique } from "./helpers";

test("signed-out visitors cannot reach admin pages or APIs", async ({ page, request }) => {
  await page.goto("/admin/leads");
  await expect(page).toHaveURL(/\/admin\/login/);
  expect((await request.get("/api/admin/leads", { maxRedirects: 0 })).status()).toBe(401);
  expect((await request.get("/admin/export", { maxRedirects: 0 })).status()).toBe(307);
  expect((await request.patch("/api/admin/leads/abc", { data: { status: "WON" }, maxRedirects: 0 })).status()).toBe(401);
});

test("a wrong password is refused", async ({ page }) => {
  await page.goto("/admin/login");
  await page.fill("#email", ADMIN.email);
  await page.fill("#password", "definitely-wrong-password");
  await page.click("button[type=submit]");
  await expect(page.locator(".err")).toContainText("not correct");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test.describe("signed in", () => {
  test.use({ storageState: AUTH_FILE });


test("an admin can add content and it appears on the website", async ({ page }) => {
  await asAdmin(page);
  const q = `E2E question ${unique()}?`;
  await page.goto("/admin/content/faqs/new");
  await page.fill("#f-question", q);
  await page.fill("#f-answer", "Yes, this answer was added from the admin panel in a test.");
  await page.selectOption("#f-scope", "contact");
  await page.selectOption("#f-status", "PUBLISHED");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/content\/faqs\/[a-z0-9]{20,}\?saved=/);
  const editUrl = page.url().split("?")[0];

  // The page is regenerated in the background after the save; the next visit or two shows the change.
  await expect.poll(async () => { await page.goto("/contact"); return page.getByText(q).count(); }, { timeout: 20_000 }).toBe(1);

  // Edit, then archive: it disappears from the site.
  await page.goto(editUrl);
  await page.selectOption("#f-status", "ARCHIVED");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".adm-editor .notice")).toHaveText("Saved.");
  await expect(page.locator("#f-status")).toHaveValue("ARCHIVED");
  await expect.poll(async () => { await page.goto("/contact"); return page.getByText(q).count(); }, { timeout: 20_000 }).toBe(0);
});

test("the API rejects unknown fields and invalid status moves", async ({ page }) => {
  await asAdmin(page);
  const list = await (await page.request.get("/api/admin/leads?status=SPAM&per=1")).json();
  expect(list.ok).toBe(true);
  const bad = await page.request.patch("/api/admin/leads/whatever", { data: { status: "WON", email: "x@example.com" } });
  expect(bad.status()).toBe(422);
});
});
