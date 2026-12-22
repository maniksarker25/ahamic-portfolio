# Ahamic Solutions — website + admin dashboard

Next.js 16 (App Router) · MongoDB · Cloudinary · JWT sessions.

Every piece of content on the public site — services, projects, team, pricing, testimonials,
FAQs, blog, careers, clients, map, legal pages and all site settings — is stored in MongoDB
and edited at **`/admin-dashboard`**. Form submissions are saved as **Leads**.

## Setup

1. `npm ci`
2. Copy `.env.example` to `.env.local` and fill in:
   - `MONGODB_URI` — e.g. a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
   - `JWT_SECRET` — 32+ random characters (`node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`)
   - `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` — your first owner account
   - `CLOUDINARY_*` — for image uploads
3. `npm run seed` — creates indexes, loads the starting content and your owner account.
   Safe to re-run: it never overwrites existing content. **Remove `ADMIN_PASSWORD` afterwards.**
4. `npm run dev`, then sign in at <http://localhost:3000/admin-dashboard>.

On your host (e.g. Vercel) set the same variables (without `ADMIN_*`) plus `NEXT_PUBLIC_SITE_URL`.
The database must be reachable at build time: public pages are pre-rendered from it.

Placeholder content from the old site (team, testimonials, map numbers, pricing, jobs, blog drafts)
is seeded **unpublished** — edit it with real information, then publish.

## How it fits together

| Piece | Where |
| --- | --- |
| Content model (fields of every collection + settings) | `lib/content/registry.ts` — the single source of truth |
| Validation (built from the registry, Zod) | `lib/server/validation.ts` |
| Public data access (published only) | `lib/data.ts` |
| Admin Server Actions | `app/actions/admin/*` |
| Public form actions (contact, booking, newsletter) | `app/actions/forms.ts` |
| Dashboard UI | `app/admin-dashboard`, `components/admin` |
| Seed content | `scripts/seed-data.ts` |

**Adding a field:** add it to the collection in `registry.ts` (the form, validation and storage
follow automatically), then show it on the public page.

Public pages are static. Saving anything in the dashboard calls `revalidatePath('/', 'layout')`,
so the next visitor sees the change; there is no rebuild or redeploy.

## Security

- **Sessions:** JWT (HS256, `jose`) in an `httpOnly`, `SameSite=Strict`, `Secure` (`__Host-`) cookie, 8 hours.
- **Three layers of checks:** `proxy.ts` verifies the token on every dashboard request; the dashboard
  layout and **every Server Action** call `requireAdmin()`, which also checks the database. A disabled
  admin or a revoked token is rejected immediately.
- **Revocation:** each admin has a `tokenVersion`; changing a password, "Sign out everywhere",
  disabling or resetting an admin bumps it and invalidates their old tokens.
- **Passwords:** bcrypt (cost 12), min. 10 characters with letters and numbers.
- **Brute force:** login is rate-limited per account (5 / 15 min) and per IP (20 / 15 min), stored in
  MongoDB so it holds across serverless instances. Unknown emails take the same time as wrong passwords.
- **Input:** every write is validated against the registry (unknown fields stripped, lengths capped,
  only `https:`/`mailto:`/`tel:`/relative URLs, image URLs must be on our Cloudinary account).
  Markdown is rendered without raw HTML; JSON-LD is escaped.
- **Uploads:** signed, direct browser → Cloudinary uploads (images only, 10 MB max, fixed folder).
  Replaced or deleted images are removed from Cloudinary.
- **Roles:** *owner* (everything, including managing admins) and *admin* (content and leads).
- **Invites and password resets:** owners invite admins by email; nobody else ever knows their password.
  Each email carries a one-time link (invite: 48 h, reset: 1 h) plus the dashboard address. Only a
  SHA-256 of the token is stored; it is deleted when used, replaced when a new link is issued, and
  revoked when the admin is disabled or deleted. Using a link signs out the admin's other sessions.
  "Forgot password?" answers identically for unknown emails and is rate-limited. Links are built from
  `NEXT_PUBLIC_SITE_URL`, never from the request's Host header.
- **Audit log:** sign-ins, failed sign-ins and every change are listed on the dashboard overview (kept 180 days).
- The dashboard is `noindex`, `no-store`, not frameable, and disallowed in `robots.txt`.

Locked out? Use **Forgot your password?** on the sign-in page (needs email set up), or from a terminal:
`ADMIN_PASSWORD='new-password-123' npm run admin:reset -- you@example.com`

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
