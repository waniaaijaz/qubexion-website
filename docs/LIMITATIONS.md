# Known limitations

- No two-factor sign-in for the admin yet. Use long, unique passwords.
- No preview of draft content on the live site; publish to see it, or keep it as a draft.
- Uploaded files are checked for type, size and real file signature, but not scanned for malware.
  Add a scanner (for example ClamAV or a provider's scanning) before accepting files from the public at scale.
- Unknown addresses under `/services/`, `/industries/`, `/work/` and `/insights/` show the 404 page with
  `noindex`, but answer with HTTP 200 when served after a content change (a side effect of partial
  prerendering). Search engines respect the `noindex`.
- After an admin edit, pages refresh on the next request; a visitor with the page already open sees the
  change after reloading.
- The content editor uses plain fields and markdown, not a visual page builder.
- Email needs Resend and a verified sending domain; without it, emails are logged as skipped.
- Legal pages are drafts, and the privacy page still lists providers as a placeholder. Both need a lawyer's
  review before launch.
- Demonstration projects must be replaced with real, approved case studies.
