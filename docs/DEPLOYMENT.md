# Deployment

Nothing deploys automatically. These are the steps for a manual deploy.

## Easiest path: Vercel + Neon

1. Import the GitHub repo in Vercel (framework is detected as Next.js).
2. In the project, Storage > add Neon Postgres. It sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. Environment variables: `BETTER_AUTH_SECRET` (32+ random characters), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
4. Deploy. The `vercel-build` script applies migrations and creates the first admin
   (`scripts/deploy-setup.ts`), then builds. `BETTER_AUTH_URL` can stay empty on Vercel: the production
   domain is used.
5. Remove `ADMIN_PASSWORD` after the first deploy. Add the domain under Settings > Domains.
6. `vercel.json` runs the follow-up reminder job once a day (Hobby plan limit) once `CRON_SECRET` is set.

## Host

Any Node.js 20.9+ host that runs Next.js (Vercel, Render, Railway, a VPS with `npm start` behind a proxy).
Postgres: Neon, Supabase, RDS or self-hosted Postgres 16.

## Services to set up

| Service | Variables | Needed for |
|---|---|---|
| Postgres | `DATABASE_URL` | Inquiries, admin, CMS |
| Better Auth | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (the public https address) | Admin sign-in |
| Cloudflare R2 (or S3) | `S3_ENDPOINT`, `S3_REGION=auto`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, then `NEXT_PUBLIC_UPLOADS_ENABLED=true` | Media library, inquiry files |
| Resend | `RESEND_API_KEY`, `MAIL_FROM` (verified domain), `LEADS_NOTIFY_EMAIL` | All emails |
| Cloudflare Turnstile | `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Spam check on the form |
| Upstash Redis | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limit across several servers |
| Plausible | `NEXT_PUBLIC_PLAUSIBLE_SRC`, `PLAUSIBLE_API_KEY`, `PLAUSIBLE_SITE_ID` | Visitor analytics |
| Cron | `CRON_SECRET` | Follow-up reminders |

R2 bucket: keep it private (no public access). Add a CORS rule allowing `PUT` and `GET` from your site's
origin with header `Content-Type`. Create an API token with Object Read and Write on that bucket only.

`NEXT_PUBLIC_*` values are built into the page, so rebuild after changing them.

## Steps

```bash
npm ci
npm run db:deploy          # apply migrations
npm run build
npm start
npm run content:import     # once, copies the built-in content into the CMS
npm run admin:create -- you@company.com "a long password" "Your Name"
```

Cron: call `GET https://qubexion.com/api/cron/follow-ups` hourly with header
`Authorization: Bearer <CRON_SECRET>` (Vercel Cron, GitHub Actions schedule, or the host's scheduler).

The server checks the variables at start-up and stops with a clear message if a group is half set.

## Monitoring

- `/admin/emails` shows failed emails (retry from there or the lead page).
- `/admin/audit` shows sign-ins, failed sign-ins and every change.
- Use the host's logs and an uptime check on `/` and `/api/services`.

## Backup and restore

Database (daily, keep at least 14 days; most managed Postgres hosts do this for you):

```bash
pg_dump --format=custom --no-owner "$DATABASE_URL" > qubexion-$(date +%F).dump
# restore into an empty database
pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL" qubexion-2026-01-01.dump
```

Files: turn on R2/S3 object versioning or copy the bucket on a schedule
(`rclone sync r2:qubexion backup:qubexion`). Database rows point to object keys, so restore both from the same day.

Test a restore into a separate database at least once before launch.

## Secrets

Keep secrets only in the host's environment settings. If a key is ever pasted into a chat, an issue or a
commit, rotate it at the provider.
