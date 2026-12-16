# Projects in the CRM: hand-over for the CRM work

The team manages projects in the CRM (crm.nexushorizonadvisors.com), using the CRM's own sign-in and
roles. The website stays the one place that validates project data, stores it and refreshes its pages:
the CRM calls the endpoints below. Both apps share the same Neon database.

## 1. Fix first: the CRM's project matching

The CRM's lead page reads `public.projects` expecting columns like `price_min` and `is_active`
(`lib/projects.ts`, `listProjects()`). The website's `projects` table has a different shape (developer,
price sheets and MahaRERA checks in their own tables), so that query fails and the lead page errors.

The website now provides a view with exactly the columns the CRM expects:

- `public.project_matching`: `slug, name, developer, area, project_type, status, possession_date,
  price_min, price_max, configurations, rera_number, url, is_active, updated_at`
- `area` is the display name ("Baner", "Pimple Saudagar"); `status` is `pre-launch`, `under-construction`
  or `ready`; prices are rupees; `configurations` is `[{ label, carpetSqftMin, carpetSqftMax, priceMin, priceMax }]`;
  `is_active` = published and not a sample.

CRM change: in `listProjects()` use `public.project_matching` instead of `public.projects` (both in the
`to_regclass` check and the `FROM`), and wrap the query so a failure shows no suggestions instead of an error.

## 2. Settings (both Vercel projects)

- `CRM_API_SECRET`: one long random value, the same in the website and CRM projects. Without it the
  website's CRM endpoints answer 404.
- CRM side: the website address, e.g. `WEBSITE_URL=https://www.nexushorizonadvisors.com`.

## 3. Endpoints (website)

Every request: `Authorization: Bearer $CRM_API_SECRET`, `x-crm-user: <signed-in email>`,
`x-crm-role: admin | advisor` (from the CRM session), JSON bodies.

| Method and path | Who | What |
|---|---|---|
| `GET /api/crm/projects` | all | List: `{ projects: [{ slug, name, developer, area, status, published, reviewStatus, updatedAt, check }] }` |
| `GET /api/crm/projects/:slug` | all | `{ project, reviewStatus, check }`; `project` is the import format (see `packages/db/src/catalog.ts`, `projectInput`) |
| `PUT /api/crm/projects/:slug` | all | Create or update with the full `project`. 422 `{ errors: { "prices.rows.0.carpetSqft": "…" } }` on any problem, nothing written. 200 `{ saved, published, takenOffline, check }` |
| `POST /api/crm/projects/:slug/review` | all | `{ ready: true \| false }` → `{ reviewStatus }` |
| `POST /api/crm/projects/:slug/publish` | Admin | `{ live: true \| false }`. 409 `{ check }` while something required is missing; 403 for advisors |
| `GET /api/crm/developers` | all | `{ developers }` (import format) |
| `PUT /api/crm/developers/:slug` | all | Create or update a developer; 422 `{ errors }` |
| `GET /api/crm/options` | all | `{ areas: [{ value, label }], developers, statuses }` for form dropdowns |
| `POST /api/crm/load-prepared` | Admin | Loads the projects prepared in `packages/db/data/catalog.json` as drafts |

`check` is `{ canPublish, blocking: string[], recommended: string[] }`:
- Blocking (Suyash, 16 Dec 2026: a project goes live only when everything its page shows is filled in):
  project background, our take, project facts, commute times, amenities, ready reckoner rate; for registered projects
  a MahaRERA number and a MahaRERA check (completion dates + check date); figures that look like typos
  (₹/sq ft out of range, ranges upside down, payment plan not adding to 100%). Pre-launch projects can go
  live without the MahaRERA number and check.
- Recommended (never blocks): photos. Many projects are pre-launch or under construction with no photos yet
  (Suyash, 17 Dec 2026); the page then simply has no gallery.

## 4. What the CRM screens should do (agreed with Suyash)

- Projects list with status (Draft / Ready for review / Live) and the blocking count; a "Load prepared
  projects" button for Admins.
- A project form for every field of the import format, phone-friendly: prices in ₹ lakh, MahaRERA carpet
  (not the balcony-inclusive "usable" area from sales messages), towers/phases, booking tokens, payment
  plan, conditions, MahaRERA check (with a link to MahaRERA; no API exists and its details are behind a
  captcha, so the team types the figures), our take.
- Beside the form: red "needed to publish", amber "suggested" (photos), "Mark ready for review", and for Admins
  a Publish button that stays disabled while `check.canPublish` is false.
- Pre-launch projects can be published without a MahaRERA number; the website labels them
  "MahaRERA registration not yet received", warns buyers not to pay before registration, and keeps them
  out of Google until a number is added.
- Later: photo upload (Vercel Blob) and automatic draft extraction from brochures and price sheets.

## 5. Ready reckoner rate (new field)

Projects take an optional `readyReckoner` object in the same PUT body:

```json
"readyReckoner": {
  "ratePerSqm": 61500,
  "zone": "Baner 11/2",
  "surveyNumbers": "S. No. 28/3B/1, 30/5/2",
  "year": "2026-27",
  "checkedOn": "2026-12-15",
  "source": "IGR Maharashtra e-ASR"
}
```

- `ratePerSqm` is the ASR residential-flat rate in ₹ per **sq m of built-up area** for the project's zone/sub-zone (10,000–5,00,000; a per sq ft figure is refused as a typo).
- How the team finds it: igrmaharashtra.gov.in → e-ASR → Pune district → taluka → village, then the zone for the project's survey number (from the brochure or the MahaRERA certificate). Rates are by zone, **not by pincode**.
- The project page converts it to ₹ per sq ft of carpet (× 1.2 ÷ 10.7639) and shows it next to the asking rate. Without it, the page shows a locality range where we have a checked one (Baner today), otherwise nothing.
- A missing rate blocks publishing, like everything else the page shows.
- CRM editor: one small group "Ready reckoner" with these six fields.
