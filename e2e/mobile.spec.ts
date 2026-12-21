import { expect, test } from "@playwright/test";

test("mobile menu opens and navigates", async ({ page }) => {
  await page.goto("/");
  const burger = page.locator("button[aria-controls=drawer]");
  await burger.click();
  await expect(burger).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Contact" }).first().click();
  await expect(page).toHaveURL(/\/contact/);
});
