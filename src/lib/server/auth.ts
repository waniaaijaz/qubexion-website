import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { db } from "./db";

// Admin sign-in only. There is no public sign-up: admins are created with `npm run admin:create`.
export const auth = betterAuth({
  database: prismaAdapter(db(), { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  user: { additionalFields: { role: { type: "string", required: false, defaultValue: "editor", input: false } } },
  rateLimit: { enabled: true, window: 60, max: 20, customRules: { "/sign-in/email": { window: 60, max: 5 } } },
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  plugins: [nextCookies()],
});

export type AdminSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

// Returns the signed-in admin, or null.
export async function getAdmin(): Promise<AdminSession | null> {
  return auth.api.getSession({ headers: await headers() });
}

// For admin pages and actions: the signed-in admin, or a redirect to the login page.
export async function requireAdmin(): Promise<AdminSession> {
  const s = await getAdmin();
  if (!s) (await import("next/navigation")).redirect("/admin/login");
  return s!;
}
