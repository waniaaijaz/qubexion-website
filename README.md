# Qubexion Tech website

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. Public website for qubexion.com.

## Run locally

```bash
npm install        # Node.js 20.9 or newer
npm run dev        # http://localhost:3000
```

Checks:

```bash
npx tsc --noEmit   # types
npm run lint       # ESLint
npm run build      # production build (type errors are NOT ignored)
npm start          # serve the production build
```

## Where things are

| Path | What |
|---|---|
| `src/app/` | Pages and routes. `api/leads` is the inquiry endpoint. |
| `src/components/site/` | Header, footer, intro, diagram, form, filters and shared blocks |
| `src/content/` | Services, industries, demo projects, process, technology, FAQs, articles. Moves to the database and admin CMS in Phases 3 and 4. |
| `src/config/site.ts` | Company facts: email, phone, hours, booking link, legal name |
| `src/lib/validation/lead.ts` | Zod schema shared by the form and the API |
| `public/brand/` | Logo files |

## Content rules

- Demonstration projects are labelled on every page. Replace them with real case studies only with client permission.
- `site.founded` and `site.projectsDelivered` have `confirm: true`, which hides them. Set it to `false` once the figures are confirmed.
- Testimonials are not shown until verified ones exist.
- Legal pages are drafts and must be reviewed by a lawyer before launch.
