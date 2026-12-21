import { expect, type Page } from "@playwright/test";

export const ADMIN = { email: process.env.E2E_ADMIN_EMAIL ?? "admin@example.com", password: process.env.E2E_ADMIN_PASSWORD ?? "test-password-123" };

export const AUTH_FILE = "e2e/.auth/admin.json";

// Tests that need an admin use the session saved by auth.setup.ts (test.use({ storageState: AUTH_FILE })).
export async function asAdmin(page: Page) {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Overview");
}

export const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Fills and sends the 3-step contact form.
export async function sendInquiry(page: Page, name: string, extra?: (page: Page) => Promise<void>) {
  await page.goto("/contact");
  await page.fill("#fullName", name);
  await page.fill("#email", `${name.toLowerCase().replace(/\W+/g, ".")}@example.com`);
  await page.fill("#country", "Pakistan");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.selectOption("#service", { index: 1 });
  await page.selectOption("#industry", { index: 1 });
  await page.fill("#description", "We need a booking and records system for three clinics, with reminders.");
  await page.check('input[value="New project"]');
  await page.selectOption("#budget", { index: 1 });
  await page.selectOption("#timeline", { index: 1 });
  await page.getByRole("button", { name: "Continue" }).click();
  if (extra) await extra(page);
  await page.check("input[name=consent]");
  await page.getByRole("button", { name: "Send inquiry" }).click();
}
