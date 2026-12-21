import { site } from "@/config/site";

// The site's public address. BETTER_AUTH_URL wins; on Vercel the production domain is used when it is not set
// (that is qubexion.com once the domain is added, the .vercel.app address before).
const vercel = (v?: string) => (v ? `https://${v}` : undefined);

export const publicUrl = () => process.env.BETTER_AUTH_URL || vercel(process.env.VERCEL_PROJECT_PRODUCTION_URL) || site.url;

// Addresses allowed to sign in to the admin: the public one plus this deployment's own Vercel addresses.
export const trustedOrigins = () =>
  [process.env.BETTER_AUTH_URL, ...[process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].map(vercel)]
    .filter((v): v is string => Boolean(v));
