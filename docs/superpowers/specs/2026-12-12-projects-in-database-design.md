# Project listings from the database — design

Approved by Suyash on 12 Dec 2026 ("make it working through the database only").

## Why
Project and developer data will feed a CRM and AI features later, so it lives in the same
Postgres database as enquiries (Neon), not in files. Suyash shares developer material
(brochures, price sheets, MahaRERA pages); Claude extracts the details and loads them.

## Goals
- Developers, projects, flat-type prices and MahaRERA checks stored in Postgres, with
  history kept for prices and MahaRERA checks (a change adds a row; nothing is overwritten).
- The website reads only the database. Pages stay pre-built for speed and SEO and refresh
  within an hour on their own, or at once when an import asks for it.
- One import command loads a project from a JSON file (the extracted material), validated
  before it touches the database, and safe to re-run (upsert).
- Fictional sample projects exist only in test/local databases; the seed refuses production.

## Non-goals (for now)
- Admin screens and CRM workflows (next phase; tables are designed for them).
- AI features (embeddings, summaries): later, on the same database (pgvector).
- Image hosting: images are URLs; samples use files in /public. Vercel Blob comes with real photos.

## Approaches considered
1. **Normalised core + JSON details (chosen).** Tables for developers, projects, prices and
   MahaRERA checks; descriptive groups (our take, commute, amenities, building facts, images)
   as validated JSON columns. Queryable where it matters (price, area, dates), flexible elsewhere.
2. Fully normalised (a table per amenity, commute item, image…): more joins and migrations for
   fields nobody filters on.
3. Keep files and sync to the database: two sources of truth; rejected by the "database only" goal.

## Decisions
- Leads keep `project` as the project slug (text), so an enquiry is never lost to a missing project.
- Visibility rule unchanged: `published && !sample`; samples only with SHOW_SAMPLE_PROJECTS=1
  outside production.
- No DATABASE_URL (e.g. preview builds) → listings section hidden, site builds as before.
- Refresh: `revalidate = 3600` site-wide; `POST /api/revalidate` with REVALIDATE_SECRET for instant updates.
- Tests use PGlite with the sample seed; production uses Neon over HTTP.

## Left to the builder
Column names, indexes, the import file format details (it mirrors the current sample JSON).
