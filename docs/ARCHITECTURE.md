# Architecture

## Overview

One Next.js 16 app serves the public site, the admin and the JSON API. Postgres (through Prisma 7 and the
`pg` adapter) holds inquiries, content, users and logs. Files live in a private S3-compatible bucket
(Cloudflare R2 recommended). Optional services: Resend (email), Cloudflare Turnstile (spam check),
Upstash Redis (shared rate limit), Plausible (analytics).

```
Browser ──> Next.js (src/proxy.ts guards /admin)
             ├─ (site) pages ── content repo ──> Postgres  (falls back to src/content/ when empty)
             ├─ /admin pages + server actions ──> Postgres, audit log, cache tags
             ├─ /api/* JSON routes
             └─ signed URLs ──> S3 / R2 bucket (browser uploads and downloads directly)
```

## Content and caching

- `src/lib/content/repo.ts` is the only place pages read content. Each getter uses `"use cache"` with a tag
  (`TAGS`) and returns only published rows. Articles with a future `publishAt` stay hidden until that time
  (cache life "minutes").
- If the database is not configured, or a table is empty, the getter returns the built-in content from
  `src/content/`, so the site never shows empty pages.
- Admin saves call `updateTag(...)`, so the change shows on the next request.
- `cacheComponents` (partial prerendering) is on. Dynamic `[slug]` pages read `params` inside `<Suspense>`.

## Admin

- Better Auth with email and password, no public sign-up. Users are created by an admin or with
  `npm run admin:create`. Password reset by email. Changing the password signs out other sessions.
- Roles: `admin` (everything) and `editor` (inquiries, content, media, analytics). Permissions are in
  `src/lib/permissions.ts`; every page, server action and API route checks them on the server
  (`requireAdmin(perm)` / `apiAdmin(perm)`). The last admin cannot be removed or demoted.
- Every change writes an audit row (`src/lib/server/audit.ts`). IPs are stored only as salted hashes.

## Inquiries and email

1. The form asks `/api/uploads` for a signed URL per file and uploads straight to the bucket.
2. `POST /api/leads` validates with the same Zod schema as the form, rate-limits, checks the honeypot
   and Turnstile, verifies each uploaded file (size, real file signature), and saves the lead.
   A client-generated `idempotencyKey` makes double submits return the same lead.
3. `src/lib/server/email/workflows.ts` sends the team notice and the customer confirmation. Each email has
   a dedupe key, is retried up to 3 times, and is written to `EmailLog`. A mail failure never loses the lead.
4. Follow-up reminders: `GET /api/cron/follow-ups` (Bearer `CRON_SECRET`) emails the assignee for leads
   whose follow-up date has come.

## Files

`src/lib/files.ts` lists the allowed types (PDF, PNG, JPG, WebP, DOC, DOCX; no SVG or HTML) with their magic
bytes. Object keys are random ids chosen by the server; the original filename is kept only in the database.
After upload the server reads the first bytes and deletes anything whose signature does not match.
Public media is served through `/media/<id>` (redirect to a 1-hour signed URL); inquiry files only through
`/admin/files/<id>`, which needs the `leads.read` permission and is audited.

## Security

- Headers in `next.config.ts`: CSP (storage origin added automatically), HSTS in production,
  X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy. Admin and API responses are `no-store`.
- Rate limits: inquiries 5 per 10 minutes per IP, uploads 10 per 10 minutes, sign-in 5 per minute,
  password reset 3 per 5 minutes.
- Markdown is rendered without raw HTML and with an allow-list of elements.
- `src/instrumentation.ts` checks the environment at start-up and refuses to run in production when
  a group of variables is half set (see `src/lib/server/env.ts`).
- Secrets live only in environment variables. `.env*` is git-ignored except `.env.example`.
