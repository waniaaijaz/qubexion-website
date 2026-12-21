# Qubexion Tech website

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. Public website for qubexion.com.

## Run locally

Needs Node.js 20.9+ and Postgres 16 (or Docker).

```bash
cp .env.example .env               # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
docker compose up -d               # local Postgres, matches the DATABASE_URL in .env.example
npm install                        # also generates the Prisma client
npm run db:migrate                 # create the tables
npm run admin:create -- you@company.com "a long password" "Your Name"
npm run dev                        # http://localhost:3000, admin at /admin
```

Without `DATABASE_URL` the public site still runs; the contact form then says inquiries are not connected.

Checks (the same ones CI runs on every pull request):

```bash
npm run lint
npm run typecheck
npm test           # unit tests, plus API tests against DATABASE_URL
npm run build
```

## Backend

| Part | How it works |
|---|---|
| Inquiries | `POST /api/leads`: rate limit (5 per 10 min per IP, IP stored only as a salted hash), Zod validation, honeypot (bots are saved as Spam and get the normal answer), Turnstile when configured, insert with an audit event, then emails. A mail failure never loses the inquiry. |
| Email | Resend. Team notification plus a confirmation to the customer. Skipped (and logged) when not configured. |
| Admin | `/admin`, Better Auth email and password, no public sign-up. Overview, inquiries list (search, status filter, pages, CSV export), detail page (status, assignee, notes, history). |
| Access | `src/proxy.ts` redirects signed-out visitors; every admin page, action and the CSV export also checks the session on the server. Sign-in is limited to 5 tries a minute. |
| Headers | CSP, HSTS (production), X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy in `next.config.ts`. Admin and API responses are `no-store`. |
| Database | Prisma 7 with the pg adapter. Schema and migrations in `prisma/`. |

## Deploying

Nothing deploys automatically. On the host: set the variables from `.env.example`, run `npm run db:deploy`, then `npm run build && npm start` (or use the host's Next.js preset). Create the first admin with `npm run admin:create`.

## Where things are

| Path | What |
|---|---|
| `src/app/(site)/` | Public pages |
| `src/app/admin/` | Admin area |
| `src/app/api/` | `leads` (inquiries) and `auth` (Better Auth) |
| `src/lib/server/` | Database, auth, rate limit, Turnstile, email |
| `prisma/` | Schema and migrations |
| `tests/` | Vitest tests |
| `src/components/site/` | Header, footer, intro, diagram, form, filters and shared blocks |
| `src/content/` | Services, industries, demo projects, process, technology, FAQs, articles. |
| `src/config/site.ts` | Company facts: email, phone, hours, booking link, legal name |
| `src/lib/validation/lead.ts` | Zod schema shared by the form and the API |
| `public/brand/` | Logo files |

## Content rules

- Demonstration projects are labelled on every page. Replace them with real case studies only with client permission.
- `site.founded` and `site.projectsDelivered` have `confirm: true`, which hides them. Set it to `false` once the figures are confirmed.
- Testimonials are not shown until verified ones exist.
- Legal pages are drafts and must be reviewed by a lawyer before launch.
