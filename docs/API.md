# API

All JSON responses have `ok: true|false`. Errors carry `error` (a short code). Lists carry `meta`
(`total`, `page`, `per`).

## Public

| Method and path | What it does |
|---|---|
| `POST /api/leads` | Send an inquiry. Body: the fields of `leadSchema` (`src/lib/validation/lead.ts`), `idempotencyKey` (uuid), optional `turnstileToken`, optional `attachments: [{key, name}]`. Answers `201 {id, mailed}`, or `200 {duplicate: true}` for a repeat key. Errors: `400 invalid_json / captcha / attachment`, `422 validation` with `issues`, `429 rate_limited` with `Retry-After`, `503 not_configured`. |
| `POST /api/uploads` | Signed upload URL for one inquiry file. Body `{name, size}`. Answers `{key, url, mime}`; the browser then `PUT`s the file to `url` with that `Content-Type`. Errors: `415 type`, `413 size`, `422 validation`, `429`, `503`. |
| `GET /api/services` | Published services |
| `GET /api/industries` | Published industries |
| `GET /api/projects` | Published projects |
| `GET /api/blog` | Published articles. `?q=`, `?category=`, `?tag=`, `?page=` (20 per page) |
| `GET /media/{id}` | Redirect to a short-lived signed URL for a media library file |
| `GET /api/cron/follow-ups` | Header `Authorization: Bearer $CRON_SECRET`. Emails due follow-up reminders. Call hourly. |
| `/api/auth/*` | Better Auth (sign-in, sign-out, password reset). Sign-up is disabled. |

## Admin (signed-in session cookie, permission in brackets)

| Method and path | What it does |
|---|---|
| `GET /api/admin/leads` | `?status=&q=&sort=&page=&per=` (leads.read). Spam and archived are hidden unless asked for by status. |
| `GET /api/admin/leads/{id}` | One lead with notes, events, files, emails (leads.read) |
| `PATCH /api/admin/leads/{id}` | `{status?, assigneeId?, followUpAt?}` (leads.update). Status changes follow the allowed transitions in `src/lib/leads.ts`. |
| `DELETE /api/admin/leads/{id}` | Only for Spam, Lost or Archived leads (leads.delete, admins). Deletes its files too. |
| `POST /api/admin/leads/{id}/notes` | `{body}` (leads.update) |
| `GET /api/admin/leads/count` | Number of new leads, for the sidebar badge (leads.read) |
| `POST /api/admin/media/presign` | `{name, size}` signed upload URL for the media library (media.upload). `507 quota` when the library is full. |
| `GET /api/admin/audit-logs` | `?action=&page=` (audit.read, admins) |
| `GET /admin/export` | CSV of leads with the current filters (leads.export). Audited. |
| `GET /admin/files/{id}` | Download an inquiry attachment (leads.read). Audited. |

Signed-out requests get `401 unauthorized`; a missing permission gets `403 forbidden`.
Most admin changes (content, settings, users) go through server actions in `src/app/admin/*-actions.ts`,
which check the same permissions.
