# Qubexion Tech website

Public website, inquiry CRM and content admin for qubexion.com.
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 7 on Postgres, Better Auth.

## Run locally

Needs Node.js 20.9+ and Postgres 16 (or Docker).

```bash
cp .env.example .env               # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
docker compose up -d               # local Postgres, matches the DATABASE_URL in .env.example
npm install                        # also generates the Prisma client
npm run db:deploy                  # create the tables (use db:migrate when changing the schema)
npm run content:import             # copy the built-in services, industries, articles, FAQs into the CMS
npm run admin:create -- you@company.com "a long password" "Your Name"
npm run dev                        # http://localhost:3000, admin at /admin
```

Without `DATABASE_URL` the public site still runs from the built-in content in `src/content/`, and the
contact form says inquiries are not connected. Every optional service (email, storage, spam check,
analytics) is off until its variables are set; see `.env.example`.

## Checks

The same ones CI runs on every push and pull request:

```bash
npm run lint
npm run typecheck
npm test           # unit tests, plus API tests against DATABASE_URL
npm run build
npm run e2e        # Playwright, needs a running build (npm start) and E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD
```

## What is in it

| Part | Where | Notes |
|---|---|---|
| Public site | `src/app/(site)/` | Home, services, industries, work, insights, about, process, technology, contact, legal pages |
| Inquiries | `POST /api/leads` | Rate limit, honeypot, optional Turnstile, file attachments, emails, duplicate-submit protection |
| Admin CRM | `/admin/leads` | Search, filters, sort, status, assignee, follow-up date, notes, history, files, emails, CSV export |
| CMS | `/admin/content/*` | Services, industries, projects, articles (markdown, scheduled publishing), FAQs, testimonials |
| Media library | `/admin/media` | Private S3/R2 bucket, signed URLs, type and signature checks, quota |
| Settings | `/admin/settings` | Contact details, hours, booking link, social links, legal name |
| Users and roles | `/admin/users` | Admin and Editor roles, sessions, password reset |
| Audit log | `/admin/audit` | Sign-ins, failed sign-ins, every change in the admin |
| Email log | `/admin/emails` | Every email with status and retry |
| Analytics | `/admin/analytics` | Inquiry stats from the database plus Plausible when configured |

More detail:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the parts fit together, caching, security
- [docs/DATABASE.md](docs/DATABASE.md): tables and migrations
- [docs/API.md](docs/API.md): every route
- [docs/ADMIN.md](docs/ADMIN.md): first admin, roles, everyday use
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): hosting, services to set up, cron, backup and restore
- [docs/TESTING.md](docs/TESTING.md): test suites and the latest results
- [docs/LIMITATIONS.md](docs/LIMITATIONS.md): known limitations

## Content rules

- Demonstration projects are labelled on every page. Replace them with real case studies only with client permission.
- `site.founded` and `site.projectsDelivered` have `confirm: true`, which hides them. Set it to `false` once the figures are confirmed.
- Testimonials show only when marked verified and published in the admin.
- Legal pages are drafts and must be reviewed by a lawyer before launch.
- Nothing deploys automatically.
