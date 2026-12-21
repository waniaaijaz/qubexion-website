# Testing

| Suite | Command | What it covers |
|---|---|---|
| Lint | `npm run lint` | ESLint (Next.js rules, React hooks, TypeScript) |
| Types | `npm run typecheck` | `tsc --noEmit` |
| Unit and API | `npm test` | Vitest. Permissions, lead status transitions, file signatures, safe filenames, env check, content schemas, settings link safety, email escaping, idempotent content import, and the real `/api/leads` against Postgres (validation, honeypot, rate limit, duplicate submits) |
| End to end | `npm run e2e` | Playwright against a production build, desktop Chrome and Pixel 7 |
| Dependencies | `npm audit --omit=dev --audit-level=high` | Known vulnerabilities in production packages |

End-to-end tests need a running build (`npm run build && npm start`), a database, an admin user, and
`E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`. The upload test also needs storage (locally the `s3rver`
emulator or MinIO works); without it, that test is skipped, which is what happens in CI today.

End-to-end checks:

- Home page loads and says what the company does; main navigation; every service and industry page;
  project filters; contact form errors; SEO metadata; 404 page; public APIs return only published content
- Mobile menu opens and navigates
- A valid inquiry is saved, emails are logged, and the admin can change status, add a note and see it
- A double submit creates one inquiry
- File rules: wrong type, too large, and a fake PDF (wrong signature) are refused
- Signed-out visitors cannot reach admin pages or APIs; a wrong password is refused
- An admin adds content and it appears on the website
- The admin API rejects unknown fields and invalid status moves

## Latest results (2026-12-21)

- Lint: 0 problems. Typecheck: 0 errors. Build: passes.
- Vitest: 4 files, 33 tests passed.
- Playwright: 18 passed (1 setup, 16 desktop, 1 mobile), run locally with Postgres and the s3rver storage emulator.
- `npm audit --omit=dev`: 0 vulnerabilities.

CI (`.github/workflows/ci.yml`) runs all of the above on every push and pull request, with a Postgres
service, and uploads the Playwright report when a test fails.
