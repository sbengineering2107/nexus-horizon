# Team admin area — design (superseded)

> Superseded the same day: project management moves into the CRM, which already has sign-in and roles.
> The website exposes endpoints for it instead; see `docs/crm-projects-api.md`.

Agreed with Suyash on 15 Dec 2026.

## Why
The team (owner + 2–5 members) uploads and maintains project data themselves. A project goes on the
live site only when its information is complete; until then the gaps are highlighted.

## Decisions
- `/admin`, sign-in by emailed one-time link (Resend). No passwords. Roles: owner (publishes, manages
  team) and editor (prepares drafts, marks "ready for review"). The first owner is `ADMIN_OWNER_EMAIL`.
- Statuses: draft → ready for review → published. Publish is owner-only and locked until the
  required items are done:
  - registered projects: MahaRERA number, a MahaRERA check, prices, address, background;
  - pre-launch projects: prices, address, background (MahaRERA number not required).
  Recommended (amber, not blocking): our take, commute, amenities, photos (blocking once uploads exist).
- Pre-launch projects may be published (owner's decision, aware of the RERA advertising rule). Their
  pages carry "Pre-launch: MahaRERA registration not yet received" and a buyer note not to pay before
  registration, are `noindex` and stay out of the sitemap until a MahaRERA number is added.
- No MahaRERA API exists and the portal's details are behind a captcha; the team enters MahaRERA
  checks by hand in the form (history kept per check date).
- Phase 2: file uploads (Vercel Blob) and automatic extraction of drafts from brochures/price sheets.

## Out of scope now
CRM (leads in admin), AI extraction, photo upload — next phases on the same tables.
