// Pure check of environment variables (no secrets are printed, only names).
type Env = Record<string, string | undefined>;

export function checkEnv(env: Env): string[] {
  const p: string[] = [];
  const has = (k: string) => Boolean(env[k]?.trim());
  const group = (name: string, keys: string[]) => {
    const set = keys.filter(has);
    if (set.length && set.length < keys.length) p.push(`${name}: set all of ${keys.join(", ")} or none (missing ${keys.filter((k) => !has(k)).join(", ")})`);
  };
  if (has("DATABASE_URL")) {
    if (!has("BETTER_AUTH_SECRET")) p.push("BETTER_AUTH_SECRET is required when DATABASE_URL is set");
    else if ((env.BETTER_AUTH_SECRET ?? "").length < 32) p.push("BETTER_AUTH_SECRET should be at least 32 characters");
    if (!has("BETTER_AUTH_URL") && !has("VERCEL_PROJECT_PRODUCTION_URL")) p.push("BETTER_AUTH_URL is required when DATABASE_URL is set (the site's public URL)");
  }
  group("Email", ["RESEND_API_KEY", "MAIL_FROM"]);
  group("Turnstile", ["TURNSTILE_SECRET_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"]);
  group("Upstash", ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]);
  group("Storage", ["S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"]);
  group("Plausible API", ["PLAUSIBLE_API_KEY", "PLAUSIBLE_SITE_ID"]);
  if (env.NEXT_PUBLIC_UPLOADS_ENABLED === "true" && !has("S3_BUCKET")) p.push("NEXT_PUBLIC_UPLOADS_ENABLED is true but storage (S3_*) is not configured");
  for (const k of Object.keys(env)) if (k.startsWith("NEXT_PUBLIC_") && /SECRET|PASSWORD|PRIVATE|API_KEY/.test(k)) p.push(`${k} looks like a secret but NEXT_PUBLIC_ variables are sent to browsers`);
  return p;
}
