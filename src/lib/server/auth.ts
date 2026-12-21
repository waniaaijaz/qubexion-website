import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";
import { audit } from "./audit";
import { clientIp, hashIp } from "./request";
import { sendMail } from "./email/send";
import { passwordReset } from "./email/templates";
import { can, type Permission } from "@/lib/permissions";
import { publicUrl, trustedOrigins } from "./public-url";

// Admin sign-in only. There is no public sign-up: admins add users in /admin/users,
// and the first admin is created with `npm run admin:create`.
export const auth = betterAuth({
  database: prismaAdapter(db(), { provider: "postgresql" }),
  baseURL: publicUrl(),
  trustedOrigins: trustedOrigins(),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendMail(passwordReset(user.name, url), { kind: "auth.reset", to: user.email });
    },
    onPasswordReset: async ({ user }) => { await audit({ id: user.id, email: user.email }, "password.reset", "user", user.id); },
  },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  user: { additionalFields: { role: { type: "string", required: false, defaultValue: "editor", input: false } } },
  rateLimit: {
    enabled: true, window: 60, max: 30, storage: "database",
    customRules: { "/sign-in/email": { window: 60, max: 5 }, "/request-password-reset": { window: 300, max: 3 }, "/reset-password": { window: 300, max: 5 } },
  },
  advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  hooks: {
    // Audit sign-ins and failed sign-ins. Only the email typed is recorded, never the password.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;
      const email = typeof ctx.body?.email === "string" ? ctx.body.email.toLowerCase().slice(0, 200) : null;
      const ip = ctx.request ? hashIp(clientIp(ctx.request)) : null;
      const returned = ctx.context.returned;
      if (returned instanceof APIError) await audit(null, "login.failed", "user", null, { email }, ip);
      else if (ctx.context.newSession) await audit({ id: ctx.context.newSession.user.id, email: ctx.context.newSession.user.email }, "login", "user", ctx.context.newSession.user.id, undefined, ip);
    }),
  },
  plugins: [nextCookies()],
});

export type AdminSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

// Returns the signed-in admin, or null.
export async function getAdmin(): Promise<AdminSession | null> {
  return auth.api.getSession({ headers: await headers() });
}

// For admin pages and actions: the signed-in user, or a redirect to the login page.
// With a permission, a user without it gets a 404 (pages) or an error (actions).
export async function requireAdmin(perm?: Permission): Promise<AdminSession> {
  const s = await getAdmin();
  if (!s) redirect("/admin/login");
  if (perm && !can(s.user.role, perm)) notFound();
  return s;
}

export const actorOf = (s: AdminSession) => ({ id: s.user.id, email: s.user.email });
