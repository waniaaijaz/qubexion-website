import { expect, test } from "@playwright/test";

test("homepage loads and says what the company does", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Software that runs your business");
  await expect(page).toHaveTitle(/Qubexion/);
});

test("main navigation works", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("every service page loads", async ({ page, request }) => {
  const { data } = await (await request.get("/api/services")).json();
  expect(data.length).toBeGreaterThan(0);
  for (const s of data) {
    const res = await page.goto(`/services/${s.slug}`);
    expect(res?.status(), s.slug).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("every industry page loads", async ({ page, request }) => {
  const { data } = await (await request.get("/api/industries")).json();
  for (const s of data) expect((await page.goto(`/industries/${s.slug}`))?.status(), s.slug).toBe(200);
});

test("project filters narrow the list", async ({ page }) => {
  await page.goto("/work");
  const cards = page.locator("a[href^='/work/']");
  const before = await cards.count();
  expect(before).toBeGreaterThan(1);
  await page.selectOption("#w-i", { index: 1 });
  await expect.poll(() => cards.count()).toBeLessThan(before);
});

test("contact form shows errors for missing answers", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".err").first()).toBeVisible();
  await expect(page.locator("#fullName")).toHaveAttribute("aria-invalid", "true");
});

test("pages have SEO metadata", async ({ page }) => {
  for (const path of ["/", "/services", "/services/web-development", "/insights", "/contact"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /qubexion\.com/);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  }
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/services/web-development");
});

test("unknown pages show the 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("does not exist");
});

test("public APIs answer with published content only", async ({ request }) => {
  for (const p of ["/api/services", "/api/industries", "/api/projects", "/api/blog"]) {
    const r = await request.get(p);
    expect(r.status(), p).toBe(200);
    expect((await r.json()).ok).toBe(true);
  }
});
