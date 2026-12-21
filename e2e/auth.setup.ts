import { expect, test as setup } from "@playwright/test";
import { ADMIN, AUTH_FILE } from "./helpers";

// Signs in once and saves the session, so the admin tests do not hit the sign-in rate limit.
setup("sign in as admin", async ({ page }) => {
  await page.goto("/admin/login");
  await page.fill("#email", ADMIN.email);
  await page.fill("#password", ADMIN.password);
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/admin$/);
  await page.context().storageState({ path: AUTH_FILE });
});
