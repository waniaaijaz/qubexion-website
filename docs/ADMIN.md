# Admin guide

## First admin

```bash
npm run admin:create -- you@company.com "a long password" "Your Name"
```

Then sign in at `/admin`. More people are added under **Users** (admins only). New users get the password you
set and can change it under **Account**; "Forgot password" on the sign-in page emails a reset link
(needs Resend).

## Roles

| | Admin | Editor |
|---|---|---|
| Inquiries: view, update, notes, export | yes | yes |
| Delete spam/lost/archived inquiries | yes | no |
| Content: edit and publish | yes | yes |
| Media: upload | yes | yes |
| Media: delete, Settings, Users, Audit log, Email log | yes | no |
| Analytics | yes | yes |

## Everyday use

- **Inquiries**: new ones show a badge in the sidebar and a notice while the admin is open. Set status,
  assignee and a follow-up date; the assignee gets an email, and a reminder on the follow-up day when the
  cron job is set up. Spam goes to "Spam"; it can only be restored to New or archived.
- **Content**: the first time, press **Import built-in content** (or run `npm run content:import`) to copy
  the current website content into the CMS. Drafts are not shown on the site. Articles can be scheduled with
  "Publish at". Changes show on the site within seconds.
- **Media**: upload images and PDFs, then pick them in the content editor (covers, screenshots).
- **Settings**: email, phone (with a show/hide switch), WhatsApp, address, hours, booking link, social links.
- **Testimonials**: add only real ones with the client's permission and tick "verified"; only verified
  and published ones appear on the home page.
