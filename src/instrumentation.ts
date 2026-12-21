// Runs once when the server starts: checks that the environment variables fit together,
// so a half-configured deployment fails loudly instead of misbehaving.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { checkEnv } = await import("./lib/server/env");
  const problems = checkEnv(process.env);
  if (!problems.length) return;
  const msg = `[env] Configuration problems:\n- ${problems.join("\n- ")}`;
  if (process.env.NODE_ENV === "production" && process.env.SKIP_ENV_CHECK !== "true") throw new Error(msg);
  console.warn(msg);
}
