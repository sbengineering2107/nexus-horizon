# Responsive redesign: implementation report

Branch `redesign-2026`, from `main` at `73f5273`. Implements the Nexus Horizon Advisors responsive website implementation guide (v1.0, 19 December 2026), sections 01–20 and appendices A–E. Nothing has been deployed or merged.

## Route coverage

The route checker in the handoff (`qa/check_routes.py`) was run against a local production build, at 390 and 1440 px, for all 62 paths in `qa/routes.csv`.

| Run | Checks | Needing review |
|---|---|---|
| Baseline (before) | 124 | 4. Sideways page overflow at 390 px on `/blog/new-vs-ready-to-move-vs-resale-flat-pune`, `/blog/baner-vs-wakad`, `/blog/hinjewadi-vs-kharadi-for-it-professionals` and `/calculators/stamp-duty-calculator` |
| After | 124 | 2. `/services` at both widths shows one new 5×3 table: the service comparison that section 06 asks for. This is an intentional baseline change. |

All 62 paths keep their URL, status, single H1 and main landmark. Every page also keeps its enquiry-form count, FAQ count (16 article tables, 50 article FAQs) and table dimensions, including the 21×4 repayment schedule and the 6×3 stamp-duty table.

The repository also has routes outside the 62-path inventory: `/projects`, `/projects/[slug]`, `/projects/compare`, `/developers/[slug]`, `/thank-you`, `/api/*`, `/blog/rss.xml`, `llms.txt` and `llms-full.txt`. These are preserved. Project and developer pages stay unlisted, exactly as before: the "New projects" nav item and the homepage section only appear when `projectsListed()` is true. They only picked up the shared header, footer and heading scale.

## Commands and results (final run, local)

Environment matched CI: `DATABASE_URL=pglite:/tmp/nh-e2e-db`, `SHOW_SAMPLE_PROJECTS=1`, `NEXT_PUBLIC_SITE_URL=https://example.com`, with the system Chrome supplied through `PW_CHROME_PATH`.

| Command | Baseline | After |
|---|---|---|
| `pnpm lint` | pass | pass |
| `pnpm typecheck` | pass | pass |
| `pnpm test` (Vitest) | 292 passed | 295 passed (3 new) |
| `pnpm build` (includes `check-seo.mjs`) | pass, SEO check 70 pages | pass, SEO check 70 pages |
| `pnpm --filter @nh/web e2e` (Playwright, mobile project) | 118 passed, 1 skipped | 126 passed |
| `python qa/check_routes.py … --widths 390 1440` | 4 to review | 2 to review (intentional, see above) |

The test suite surfaced three real regressions, all fixed:

- A submit click was lost when leaving a field added an inline error and moved the button.
- The project checklist skipped sections on fast scrolling, because site-wide smooth scrolling was removed.
- The area-hub heading names now include the count.

Tests that checked the old design were updated, and each change is explained in its commit and in the test file. `home-v3` and `floating-contact` were replaced by `home-redesign` and `mobile-contact-bar`. New coverage is in `redesign-behaviour.spec.ts`: the area finder, contents links, keyboard scrolling of the 6-column table at 320 px, empty calculator fields, the handoff's six calculator baselines and negative transfer savings.

## Additional checks

- **Width sweep.** 16 templates at 320, 360, 390, 412, 479–481, 767–769, 820, 1023–1025, 1199–1201, 1279–1281, 1440 and 1920 px, plus all 62 routes at 320 px. Result: no page overflow, no wrapped navigation, one visible H1 and the correct header height everywhere.
- **200% default text size.** Checked at 1280, 1440, 768 and 390 px. The header collapses to the menu and nothing overflows. Two overflow issues were found and fixed along the way.
- **Accessibility (axe-core 4, WCAG 2.0/2.1/2.2 A and AA plus best-practice).** 20 pages at 390 and 1440 px. One finding (a duplicate landmark name) was fixed. The scan found no colour-contrast failures. This is an automated scan only.
- **Lab performance (unthrottled local Chrome, not field data).** Hero transfer is 124 KB on a 3× phone and 44 KB on a 1440 px desktop, within the 180 / 300 KB budgets. CLS was 0 on the home page, an article and a calculator. LCP is the hero image on the home page.
- **Joined words.** Every page's HTML was scanned for words joined across inline markup. Two joins were found on the privacy page and fixed in their own commit (`001c5d9`) for owner review. The normalised text is unchanged.

## Not run or not available here

- Firefox and WebKit. Only Chromium (Google Chrome 158.0.8127.107, system install) was available.
- Real Android Chrome and iPhone Safari devices, VoiceOver and TalkBack.
- Software-keyboard behaviour on real phones. The mobile bar does hide on focus in Chromium emulation.
- 844 × 390 landscape was not exercised specifically.
- Print output was not visually checked; print styles were added for tables, bars and navigation.
- Lighthouse CI. Its download hosts are blocked in this environment. The project's `lighthouse` CI job will run it on the pull request.
- Field Core Web Vitals. These need real traffic after release.
- Real enquiry delivery, email alerts and CRM ping. Only the local PGlite database was used, with synthetic names.
- Analytics with consent accepted or withheld. Analytics only loads on production and no provider was changed.
- Seed step. `pnpm --filter @nh/db seed-samples` printed its success line in the final run but did not exit, which looks like a local database lock. It was stopped after seeding. The earlier baseline run exited normally.

## Intentional deviations and decisions

1. **Header logo.** It now uses the supplied `nexus-header.png` (`assets/brand/logo-header.png`, unaltered). The existing horizontal logo is still used for share images, and the footer keeps the kit's badge icon.
2. **Mobile contact bar** replaces the round floating Call and WhatsApp buttons below 768 px, as section 16 specifies. The phone number stays in the footer, on contact and in CTA bands. Analytics still reports these clicks as `link_location=floating_button`, so existing reports continue.
3. **New projects.** The nav item and homepage section are kept and still gated by `projectsListed()`. When listed, the item appears before the spec's six nav items. It does not appear in production while `PROJECTS_UNLISTED` is on.
4. **Area guides** stay information-only with no lead form, which an existing test guards. "Discuss [area]" opens `/contact` without an area parameter, because the contact flow does not support one (section 07, rule 5).
5. **Service picker.** It uses the repository's existing slugs (`/contact?service=<slug>`) for all four services.
6. **Analytics events.** No events were added. Existing events are `whatsapp_click`, `call_click`, `email_click` and `generate_lead`. The suggested `sample_open`, `service_select`, `guide_open`, `calculator_engaged`, `form_start` and `enquiry_success` need owner approval and a GA4 configuration change first.
7. **WhatsApp without forms.** When lead forms are switched off, calculator "Talk to an expert" WhatsApp links now carry the page's general message and no figures (section 13). With forms on, which is production, the result is still sent in the enquiry exactly as before.
8. **Empty calculator fields.** An empty required box is no longer treated as 0. The calculator shows its existing "Enter…" guidance until the box holds a number. Formulas, defaults, ranges and rounding are unchanged.
9. **Removed visual effects.** Scroll-linked effects (hero and card parallax, header shadow, reveal-on-scroll) and the service photos are gone, as section 02 asks for calm with no extra effects. The step illustrations remain in the codebase but are no longer shown.
10. **Card summaries.** Article cards show each guide's existing meta description instead of a three-line clamp of the summary, so no text is cut. The summary is still shown as "The short answer" on the article itself.
11. **Table captions.** Captions that would repeat the heading directly above a table are kept for screen readers only. The rental-yield tables show their own labels: market evidence, annual costs and historical growth.
12. **Copy changes the spec asked for.** "Request a free call" replaces "Book a consultation" and "Request a call back". The contact H1 is now "Request a free call". The thank-you heading is "Request received. An advisor will contact you." The breadcrumb label "Home Loan Calculators" is now "Calculators". New hub and service wording reuses sentences already on each service page.

## Outstanding approvals for the owner

- **Homepage claims.** Confirm "20-minute consultation · No obligation" and "One advisor through registration" in the hero and trust strip. Both reuse wording already on the site.
- **Hero artwork.** Approve the supplied illustration (`assets/images/pune-hero-illustration.png`, AI-generated, imaginary scene). The footer's "Images are illustrative" line remains. If it isn't approved, the original `hero.jpg` is still in the repository.
- **Privacy whitespace fix** (commit `001c5d9`).
- **New analytics events** (deviation 6), if wanted.
- **Advisor portrait and stories.** No approved portrait or testimonials exist yet, so those modules stay hidden.

## Rollback

All changes are frontend only: no database migrations, no URL changes, no new dependencies.

- Before merge: don't merge the branch.
- After merge: revert the merge commit, or `git revert 61e2bf0^..<last commit>`.
- Vercel: promote the previous production deployment.

No enquiry records or unrelated changes are affected.

---

# v2 update (guide v2, sections 04–04B and all templates)

Applied on the same branch (`redesign-2026`) in two commits after `75cd9db`. Nothing was published, merged or sent, and no enquiry was submitted.

## What changed

| Area | Change |
| --- | --- |
| Header (all pages) | Static header with a single "Main" nav. The six links are in the HTML, so they work without JS. Below 768 px: a Menu button (`aria-expanded`, `aria-controls`) that switches to "Close", opens the menu in the normal flow, and closes on selection, Escape (focus goes back to the button) or an outside press. 768–1023: two rows (brand and phone, then links). From 1024: one row (72 px; 80 px from 1280), with an extra row only when large text needs it. Header phone "87884 32367" goes to `tel:+918788432367`. `aria-current` is `page` on an exact match and `location` on the parent section. The header "Request a free call" button was removed, as v2 specifies. |
| No-shift enhancement | An inline one-line script in `<body>` sets `html[data-js]` before the header is parsed, so mobile paints the collapsed menu straight away. Mobile layout shift went from 0.45 to 0. |
| Actions | Primary and secondary buttons: 10 px radius, 12×18 padding, `#687789` secondary border, 19 px icons. Actions stack below 480 px. Collection links (`.nh-next`) are underlined with an arrow. Detail links (`.nh-route`) are tinted. Disclosure toggles (`.nh-toggle`) say Show/Hide with a rotating chevron. |
| Section boundaries | 1 px `#788595` rule with a 48 px gold cap (32 px below 768), `aria-hidden`, between top-level sections on the homepage, page headers, CTA bands, the blog index, articles, calculators and services. |
| Homepage | Hero copy from v2. "View sample shortlist" jumps to the sample. The trust row is now a white list with icons. The sample shortlist has a caption plus a "Fictional example" line, a total row, and a Show/Hide cost breakdown. Service columns have route links ("Explore new projects", etc.) and "Select for my call" toggles that build the contact link. The guides and areas use route links. |
| Other templates | Services hub (open columns, route links, comparison section), service detail, Pune hub and area pages, blog index and articles (related guides, next steps), calculators hub and tool pages, how we work, contact. |
| Large-text fixes found in v2 QA | Footer grid now has four columns only from 1280. Footer links, phone and social icons wrap. The optional-details summary and the chart legend wrap. The calculator headline figure is capped at `min(2.25rem, 13vw)`. Area service links wrap. |

## Commands and results (local, CI environment)

| Check | Result |
| --- | --- |
| `pnpm lint`, `pnpm typecheck` | pass |
| `pnpm test` | 48 files, 295 tests passed |
| `pnpm build` (includes SEO check) | pass; SEO check passed for 70 pages |
| Playwright e2e (mobile project, system Chrome) | 137 passed. New: `header-v2.spec.ts`. Rewritten: `mobile-menu.spec.ts`. |
| `qa/check_components.py` (v2 reference) | geometry 33 of 33; hrefs, menu, resize, Escape, local jump, disclosure and no-JS fallback all passed |
| `qa/check_routes.py` | 124 checks, 2 marked "review table dimensions": the intentional /services comparison table, as in v1 |
| Layout sweep: 26 widths × 16 templates + 62 routes at 320 px | no problems (overflow, menu and link state, action size ≥44 px, unclipped actions, 1 px boundaries, one H1, header minimum height) |
| 200% text: 10 widths (320–1440) × 6 templates | no horizontal overflow |
| axe-core (WCAG 2.2 AA rules) | 0 violations (one duplicate landmark on /services was found and fixed) |
| Lab performance (local) | CLS 0 on mobile and desktop for home, article and calculator; LCP elements unchanged (hero image, H1, intro) |

Production-like build (no sample projects): the header is a single row from 1024. In the preview build, which lists "New projects" as a seventh link, the header uses its extra row from 1024 to 1198 and is a single row from 1199.

Before/after sheets: `v2-before-after-desktop-1440.jpg` and `v2-before-after-mobile-390.jpg`, shared with the owner and not committed.

## v2 deviations and decisions

1. **Seven-link preview header.** The guide sizes the one-row header for six links. When `SHOW_SAMPLE_PROJECTS` lists "New projects", the header wraps to a second row from 1024 to 1198 px instead of shrinking the text.
2. **Section heading.** The homepage services section is titled "How can we help?" with "Compare all services".
3. **Guide action labels.** Route links on guides use short per-article labels (`lib/content/guide-actions.ts`), for example "Compare Baner and Wakad".
4. **Service selection naming.** Toggle buttons are named "Select for my call: [service]" or "Selected for my call: [service]". Selection only changes the `?service=` value on the contact link. No new fields or tracking are added.
5. **Inline script.** The only script added is the one-line `data-js` flag. It reads and sends nothing.

## Not tested here (v2)

Firefox and WebKit, real phones and tablets, screen readers (NVDA, VoiceOver, TalkBack), 400% browser zoom as a separate pass, landscape phones, and the printed output (only checked by CSS).

## Additional approvals for v2

- The new homepage hero line and the sample-shortlist explanation ("Home B costs ₹1 lakh less…").
- The trust row wording ("Serving Pune buyers", "From first call to registration").
- The route link labels on services and guides.
- Removal of the header callback button (the CTA remains in the hero, the CTA bands and the mobile contact bar).

## Rollback (v2 only)

To keep v1 and drop v2, revert the two v2 commits on the branch (`git revert ca66511 00b2a4a`), or reset the branch to `75cd9db` before merge. Both are frontend-only, with no migrations, URL changes or dependencies.

---

# Full-width layout (addendum V3)

Applied on `redesign-2026` after `98fe25e`. It overrides the 1200 px content cap (v2 section 03) and the inset homepage image (v2 section 05). Every other v2 rule still applies. Nothing was deployed, merged or submitted.

## What changed

| Area | Change | Files |
| --- | --- | --- |
| Shared grid | `--nh-max: 1440px`. `.nh-wrap` is now min(1440 px, width − 2 gutters), centred, with the existing gutters (16/24/32/40/56). At 1440 px: 56 px margins, 1328 px content. At 1920 px: 240 px margins. Backgrounds stay on full-width sections. `Container` (`@nh/ui`) uses the same class, so every template follows. New central tokens: `--nh-read` (752 px), `--nh-read-tablet` (720 px), `--nh-tool` (1200 px), `--nh-contact` (1040 px). | `app/globals.css` |
| Hero | Edge-to-edge grid. From 1024 px: copy 47 / art 53 after a 32 px gap. The copy aligns with the grid and the art runs through the right margin, flush top, right and bottom, `object-fit: cover` at 68% 28%. Copy sets the minimum height, clamp(420 px, 34vw, 640 px). No rounded frame. Below 1024 px: copy, actions, then the 3:2 art, centred up to 600 px on tablets and edge to edge on phones. `sizes` updated for the larger art. | `components/home/hero.tsx`, `app/globals.css` |
| Reading width | Long prose is at most 752 px from 1024 px and 720 px below. The article contents rail stays 248–280 px with a 32 px gap. Service, area, about, FAQ, how-we-work and calculator explainer columns use the same token. | `.prose-nh`, `app/blog/[slug]`, `app/services/[service]`, `app/pune/[area]`, `app/about`, `app/faq`, `app/how-we-work`, `components/tools/tool-page.tsx` |
| Calculators | Tool workspace (controls, result, callback, loan guide) centred at up to 1200 px; the 54/46 split is unchanged. The hub lists up to three tools per row from 1024 px. | `components/tools/tool-page.tsx`, `app/calculators/page.tsx` |
| Contact | Form and office group centred at up to 1040 px, 2:1 with a 32 px gap, stacked below 1024 px. Fields, consent and backend unchanged. | `app/contact/page.tsx` |
| Stories | A two-story group uses two columns of up to 680 px (the module stays hidden until approved stories exist). | `components/home/testimonials.tsx` |
| Keyboard | `scroll-padding-bottom` now includes the phone contact bar's height, so a focused link is never hidden behind the bar. | `app/globals.css` |
| Large text | About page: the registration figure scales down on narrow screens (still unbroken and selectable), and the phone line and principle cards wrap. | `app/about/page.tsx` |
| Tests | New `e2e/full-width.spec.ts`: grid margins and widths at 390/480/768/1024/1440/1920/2560, full-width footer, the hero art reaching the edge and filling the band at 1024/1440/1920, copy aligned with the grid, the 32 px gap, no frame, tablet and phone art sizes, reading/tool/contact measures, service columns 2 → 4. | `apps/web/e2e/full-width.spec.ts` |

Already compliant and unchanged: the full-width white header, the six links visible from 768 px and in one row from 1024 px (production), the Menu only below 768 px, the trust row stacking below 768 px, the service columns (two at 768–1279, four from 1280), the navy footer on the shared grid, 48 px hero actions stacked below 480 px, and 150 ms transitions. The phone contact bar already stays hidden while a "Request a free call" button is on screen, so the primary CTA is never shown twice.

## Commands and results

| Check | Result |
| --- | --- |
| `pnpm lint`, `pnpm typecheck` | pass |
| `pnpm test` | 295 passed |
| `pnpm build` (CI env) | pass; SEO check passed for 70 pages |
| Playwright e2e | 150 passed (137 existing + 13 full-width) |
| `qa/check_components.py` | geometry 33 of 33; all interaction checks passed |
| `qa/check_routes.py` at 320, 390, 767, 768, 1023, 1024, 1199, 1200, 1280, 1366, 1440, 1552, 1920, 2560 | 868 checks; the 14 "review" flags are all the intentional /services comparison table (one per width) |
| Layout sweep: 30 widths (320–2560, including 1551/1552/1553) × 16 templates, plus 62 routes at 320 px | no problems |
| 200% text: 12 widths (320–2560) × 10 templates | no horizontal overflow |
| axe-core | 0 violations |
| Keyboard: 60 Tab stops on home, contact, calculator, article, services at 390/820/1440/1920 | every stop visible with a focus ring (after the bar fix) |
| Orientation: 390×844 ↔ 844×390 with the menu open and closed | no overflow; the menu closes on rotation to 844 px, six links show in landscape, and the closed state is restored on rotating back |
| Landscape phones (844×390, 932×430), tablet landscape (1024×768), zoom equivalents (1440 at 200% = 720 px, 1280 at 200% = 640 px, 1280 at 400% = 320 px) | no sideways scroll |
| Layout shift | 0 on phone and desktop for home, article and calculator; home at 768 px 0.004, 1024–2560 px 0 |

Screenshots: before and after at 390, 768, 1024, 1440 and 1920 px for 15 templates. The comparison sheets were shared with the owner and are not committed. In the "after" captures the fixed phone contact bar is hidden, because a full-page capture draws it partway down the page.

## Decisions and deviations

1. The wrapper keeps the gutter as padding instead of `width: min(...)`. The geometry is identical (checked at every width), and a background set on a wrapper still fills its own box.
2. The tool workspace and the contact group are centred inside the wider grid, as the addendum specifies, so they sit 64 px (tool) or 144 px (contact) inside the heading edge at 1440 px.
3. With "New projects" listed (preview only), the header still uses its extra row from 1024 to 1198 px, as in v2.

## Not tested

Firefox, Safari/WebKit, real iOS and Android devices (including the address bar and safe-area behaviour), screen readers, print preview, and real browser zoom (zoom was simulated by the equivalent CSS widths).

## Rollback (full-width only)

Revert the full-width commit on the branch (`git revert 27f1828`), or reset the branch to `98fe25e` before merge. Frontend only: no migrations, URL, content or dependency changes.

## Follow-up: guide and detail pages use the full column

Owner feedback: on guide pages the tables and content sat in the left half of the wider grid.

- Article, service, area, about and calculator-explainer layouts now use a flexible main column with the rail on the right edge of the grid (`minmax(0, 1fr)` plus the 248–280 px or 260–304 px rail, 32 px gap), so the column runs from the left gutter to the rail.
- Inside `.prose-nh`, data tables (`.nh-table-block`) span the whole column. Paragraphs, headings, lists and quotes keep the reading measure (752 px from 1024 px, 720 px below), as the addendum requires.
- `e2e/full-width.spec.ts` checks it at 1440 px: text ≤ 752 px, the table as wide as the article column, ending 32 px before the rail, and the rail ending on the 56 px right margin. The hero geometry checks now read the band and art in one pass after the header has settled. Repeated 10×: 130 of 130 passed.
- Re-run: lint, typecheck, 295 unit tests, build (SEO check, 70 pages), 150 e2e, the 30-width sweep, 200% text on 12 widths × 10 templates, and axe (0 violations): all pass.
