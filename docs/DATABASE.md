# Database

Postgres 16, Prisma 7. Schema: `prisma/schema.prisma`. Migrations: `prisma/migrations/`.

| Table | What it holds |
|---|---|
| `Lead` | Inquiries: contact details, service, budget, message, status, assignee, follow-up date, idempotency key, consent time, hashed IP |
| `LeadNote`, `LeadEvent` | Staff notes and the status/assignment history of a lead |
| `LeadAttachment` | Files sent with an inquiry (object key, original name, type, size) |
| `EmailLog` | Every email: kind, recipient, status (SENT, FAILED, SKIPPED), provider id, error, dedupe key |
| `AuditLog` | Who did what and when, with target and details |
| `Service`, `Industry`, `Project` | CMS content. Common columns plus a `data` JSON column validated by Zod (`src/lib/content/schemas.ts`) |
| `ProjectImage` | Screenshots of a project, ordered |
| `BlogCategory`, `BlogPost` | Articles: markdown body, tags, cover image, `publishAt` for scheduling |
| `Faq` | Questions, `scope` is `contact` or `service:<slug>` |
| `Testimonial` | Shown only when `verified` and published |
| `SiteSetting` | Key/value settings (contact details, links) |
| `MediaAsset` | Media library files |
| `Throttle` | Our rate-limit counters (when Upstash is not used) |
| `user`, `session`, `account`, `verification`, `rate_limit` | Better Auth tables |

Content tables share `status` (DRAFT, PUBLISHED, ARCHIVED), `sortOrder`, SEO fields and timestamps.

## Changing the schema

```bash
npm run db:migrate -- --name what_changed   # creates a migration in development
npm run db:deploy                           # applies pending migrations (CI and production)
```

Never edit a migration that has already run in production; add a new one.

Backup and restore: see [DEPLOYMENT.md](DEPLOYMENT.md#backup-and-restore).
