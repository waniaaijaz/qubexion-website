# Phase 2: frontend (final, approved direction)

## Look and motion
- Home is a run of animated hero sections: floating cards and logo marquee, dashboard rise with growing chart,
  orbiting integration icons, services as a notification stack (all 10 services, each links to its page),
  floating phone, scrolling industry columns, spinning globe with Pakistan, circle reveal at the end.
- Geist font everywhere, pill buttons, brand navy and teal. Curtain logo intro once per session.
- Motion: GSAP (ScrollTrigger, SplitText) and Lenis smooth scroll. `src/components/site/Reel.tsx` (home)
  and `SiteMotion.tsx` (inner pages: headline word reveals, sections rising in). Everything is off when the
  visitor's system asks for reduced motion.
- GSAP uses GreenSock's free "standard no-charge" license; Lenis and @lucasmarkes/hairline are MIT.

## Built
- Pages: home (curtain intro once per session), services and 10 service pages, industries and 8 industry pages,
  work with search and filters and 3 demo project pages, about, process (interactive), technology,
  insights with search, category and tag filters and 2 articles, contact (3-step form), privacy, terms, cookies, 404, error.
- SEO: unique titles and descriptions, canonical URLs, Open Graph, sitemap.xml, robots.txt,
  JSON-LD (Organization, WebSite, Service, Article, BreadcrumbList).
- Accessibility: skip link, keyboard dropdowns (Esc closes), mobile menu, tabs pattern on the process page,
  labelled form fields with error messages, reduced-motion support, visible focus rings.

## Not connected yet (by design, comes in later phases)
- `/api/leads` validates input but returns 503 "not_configured". The form shows an honest failure message
  and keeps the answers. No fake success.
- File attachments are checked in the browser but not uploaded.
- Booking link, spam protection, analytics and email are not connected.

## Checks run on this build
- `tsc --noEmit`: 0 errors. `eslint src`: 0 problems. `next build`: passes with type checking on.
- axe-core (WCAG 2.0/2.1/2.2 A and AA) on 13 pages at desktop and mobile: 0 violations.
- Playwright: form step validation, consent check, honest failure message, draft kept after reload,
  keyboard dropdown and Esc, API returns 422 for bad input, 404 page. All passed.

## Run it locally
```bash
unzip qubexion-web.zip && cd qubexion-web
npm install
npm run dev
```

# Phase 3: backend

- Postgres + Prisma 7: leads, notes, history events, rate-limit table, Better Auth tables (`prisma/schema.prisma`).
- Contact form saves real inquiries (`/api/leads`). Rate limit, honeypot, optional Turnstile, optional Resend emails.
  The form no longer shows a file picker: files are not uploaded yet (needs S3 or R2), so it asks people to email them.
- Admin at `/admin`: sign-in, overview, inquiries list with search, filter, pages and CSV export, and a detail page
  for status, assignee, notes and history. Admins are created from the terminal (`npm run admin:create`).
- Security headers and CSP, `noindex` on admin, server-side session checks on every admin page and action.
- Tests (Vitest, including the real API against Postgres), `docker-compose.yml`, and GitHub Actions CI.
- Secrets: `.env*` is git-ignored except `.env.example`, which holds placeholders only. No real credentials are in the repo.

Not built yet: file uploads, CMS for services/articles (content is still in `src/content/`), Plausible dashboard setup.

# Phase 4: CMS, files, roles, email workflows

- CMS in `/admin/content`: services, industries, projects (with screenshots), articles (markdown, categories,
  tags, cover, scheduled publishing), FAQs, testimonials (shown only when verified). Draft, published, archived.
  The site reads the database and falls back to the built-in content until it is imported.
- Site settings (contact details, hours, booking link, social links) editable in the admin.
- Media library and inquiry attachments on a private S3/R2 bucket with signed URLs, type and signature checks, quota.
- Users and roles (admin, editor), password reset, change password, sign out other sessions, audit log.
- Email: HTML and text templates, log with retry, no duplicates, assignment emails, follow-up reminders (cron).
- Inquiries: archive status, follow-up dates, sort, delete only for spam/lost/archived, double-submit protection.
- Admin redesigned with a sidebar, new-inquiry badge and notice, analytics page (database plus Plausible).
- Public JSON API for services, industries, projects and articles. Playwright end-to-end tests; CI runs them.
- Docs in `docs/`.
