/**
 * Project listings: validation of extracted developer material, and reads/writes against the
 * database. The website reads through listProjects/listDevelopers; the import command writes
 * through upsertDeveloper/upsertProject.
 */
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "./connection";
import { developerDeliveries, developers, projectPrices, projectReraChecks, projects } from "./schema";

/* ───────────── Input format (what the import command accepts) ───────────── */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase-words-with-dashes");
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "use YYYY-MM");
const day = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "use YYYY-MM-DD");
const int = (min = 0) => z.number().int().min(min);

export const developerInput = z.object({
  slug,
  name: z.string().min(2).max(80),
  sample: z.boolean().default(false),
  founded: z.number().int().min(1900).max(2100).optional(),
  website: z.url().optional(),
  about: z.string().min(40).max(600),
  promoterNames: z.array(z.string().min(2)).default([]),
  pune: z.object({ completed: int(), ongoing: int() }).optional(),
  /** Past Pune projects: completion promised to MahaRERA vs actual. */
  deliveries: z.array(z.object({ project: z.string().min(2), promised: yearMonth, delivered: yearMonth.optional() })).default([]),
  ourView: z.string().min(40).max(800).optional(),
  updated: day,
});

export const projectInput = z.object({
  slug,
  name: z.string().min(2).max(80),
  developer: slug,
  area: slug,
  address: z.string().min(5).max(200),
  geo: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
  type: z.enum(["residential", "commercial"]).default("residential"),
  /** pre-launch: tokens/EOI open, MahaRERA details may still be awaited. */
  status: z.enum(["pre-launch", "new-launch", "under-construction", "ready"]),
  /** Shown on the live site only when true (and not a sample). */
  published: z.boolean().default(false),
  sample: z.boolean().default(false),
  /** A developer Nexus Horizon works with as a channel partner; disclosed on the page. */
  partner: z.boolean().default(false),
  summary: z.string().min(40).max(300),
  /** Project background: the township or phase, the developer's pitch in plain words. */
  background: z.string().min(40).max(1500).optional(),
  highlights: z.array(z.string().min(3).max(120)).max(8).default([]),
  /** MahaRERA as checked by us. Completion dates and the check date come together, or not at all. */
  rera: z
    .object({
      numbers: z.array(z.string().min(5)).default([]),
      registeredOn: day.optional(),
      originalCompletion: yearMonth.optional(),
      currentCompletion: yearMonth.optional(),
    extensions: int().optional(),
    unitsTotal: int(1).optional(),
    unitsBooked: int().optional(),
    complaints: int().optional(),
    litigation: z.boolean().optional(),
    progressPct: z.number().min(0).max(100).optional(),
      progressAsOf: day.optional(),
      checkedOn: day.optional(),
    })
    .refine(
      (r) => [r.originalCompletion, r.currentCompletion, r.checkedOn].every((v) => v === undefined) || [r.originalCompletion, r.currentCompletion, r.checkedOn].every((v) => v !== undefined),
      "originalCompletion, currentCompletion and checkedOn go together: give all three or none",
    )
    .refine(
      (r) =>
        r.checkedOn !== undefined ||
        [r.unitsTotal, r.unitsBooked, r.complaints, r.litigation, r.progressPct, r.progressAsOf].every((v) => v === undefined),
      "MahaRERA figures (units, complaints, progress…) need the dates and checkedOn of that check",
    ),
  /** The developer's own target date, often earlier than the MahaRERA date. */
  developerPossession: yearMonth.optional(),
  prices: z.object({
    asOf: day,
    source: z.string().min(3).max(120),
    /** How firm the prices are: exact sheet, "onwards", launch price (may change), or negotiable. */
    priceType: z.enum(["exact", "onwards", "launch", "negotiable"]).default("exact"),
    rows: z
      .array(
        z.object({
          label: z.string().min(3).max(40),
          bhk: z.number().min(1).max(6),
          carpetSqft: z.number().int().min(200).max(10000),
          carpetSqftMax: z.number().int().min(200).max(10000).optional(),
          price: z.number().int().min(5_00_000),
          priceMax: z.number().int().min(5_00_000).optional(),
          tower: z.string().min(1).max(40).optional(),
          soldOut: z.boolean().default(false),
        }),
      )
      .min(1),
    parking: int().default(0),
    otherCharges: int().default(0),
    maintenanceDeposit: int().default(0),
    maintenancePerMonth: int().optional(),
  }),
  towers: z
    .array(
      z.object({
        name: z.string().min(1).max(40),
        reraNumber: z.string().min(5).optional(),
        possession: yearMonth.optional(),
        status: z.enum(["available", "sold-out", "pre-launch"]),
        note: z.string().max(160).optional(),
      }),
    )
    .default([]),
  booking: z
    .object({ tokens: z.array(z.object({ label: z.string().min(2).max(40), amount: int(1) })).min(1), note: z.string().max(200).optional() })
    .optional(),
  paymentPlan: z.array(z.object({ stage: z.string().min(2).max(80), pct: z.number().positive().max(100) })).default([]),
  /**
   * Government ready reckoner (IGR Maharashtra Annual Statement of Rates) for the project's land:
   * the residential-flat rate in ₹ per sq m of built-up area for its zone/sub-zone, looked up on
   * e-ASR by survey number. Rates are by zone, not pincode. 10,000–5,00,000 catches a per sq ft typo.
   */
  readyReckoner: z
    .object({
      ratePerSqm: z.number().int().min(10_000).max(5_00_000),
      zone: z.string().min(2).max(120),
      surveyNumbers: z.string().min(2).max(160).optional(),
      year: z.string().regex(/^\d{4}-\d{2}$/, "Use the financial year, e.g. 2026-27"),
      checkedOn: day,
      source: z.string().min(3).max(120).default("IGR Maharashtra e-ASR"),
    })
    .optional(),
  conditions: z.array(z.string().min(10).max(300)).default([]),
  building: z.object({
    landAcres: z.number().positive().optional(),
    towers: int(1),
    floors: z.string().min(1).max(30).optional(),
    units: int(1).optional(),
    flatsPerFloor: int(1).optional(),
    liftsPerTower: int(1).optional(),
    openSpacePct: z.number().min(0).max(100).optional(),
  }).optional(),
  commute: z
    .object({
      recordedOn: day,
      items: z.array(z.object({ to: z.string().min(2), minutes: int(1), mode: z.enum(["car", "metro"]) })).min(1),
    })
    .optional(),
  nearby: z
    .object({ metro: z.string().optional(), schools: z.array(z.string()).default([]), hospitals: z.array(z.string()).default([]) })
    .default({ schools: [], hospitals: [] }),
  amenities: z.array(z.object({ group: z.string().min(2), items: z.array(z.string().min(2)).min(1) })).default([]),
  banks: z.array(z.string().min(2)).default([]),
  take: z.object({
    strengths: z.array(z.string().min(10).max(200)).min(1).max(4),
    watch: z.array(z.string().min(10).max(200)).min(1).max(4),
    bestFor: z.string().min(10).max(200),
    notFor: z.string().min(10).max(200),
    delayRisk: z.enum(["low", "medium", "high"]),
    delayRiskNote: z.string().min(10).max(240),
    by: z.string().min(3).max(80),
    reviewedOn: day,
  }).optional(),
  siteVisitOn: day.optional(),
  /** Image URLs: site paths (/project-samples/…) or https URLs (e.g. Vercel Blob). */
  images: z
    .array(
      z.object({
        url: z.string().regex(/^(\/|https:\/\/)/, "use a /path or https:// URL"),
        alt: z.string().min(5).max(160),
        width: int(1),
        height: int(1),
      }),
    )
    .default([]),
  brochure: z.url().optional(),
  updated: day,
});

export const catalogFile = z.object({
  developers: z.array(developerInput).default([]),
  projects: z.array(projectInput).default([]),
});

export type DeveloperInput = z.output<typeof developerInput>;
export type ProjectInput = z.output<typeof projectInput>;
export type CatalogFile = z.output<typeof catalogFile>;

/** Validate an import file; throws one error listing every problem as `path: message`. */
export function parseCatalogFile(data: unknown): CatalogFile {
  const result = catalogFile.safeParse(data);
  if (result.success) return result.data;
  const lines = result.error.issues.map((i) => `${i.path.join(".") || "(file)"}: ${i.message}`);
  throw new Error(`The file has ${lines.length} problem(s):\n${lines.join("\n")}`);
}

/* ───────────── Records (what the website reads) ───────────── */

/** A project with its latest price sheet and latest MahaRERA check — the same shape as the import. */
export type ProjectRecord = ProjectInput;
export type DeveloperRecord = DeveloperInput;
export type PriceSheet = { asOf: string; source: string; rows: ProjectInput["prices"]["rows"] };

export type CatalogStore = {
  listProjects(): Promise<ProjectRecord[]>;
  listDevelopers(): Promise<DeveloperRecord[]>;
  /** Every price sheet for a project, oldest first. */
  priceHistory(projectSlug: string): Promise<PriceSheet[]>;
  upsertDeveloper(d: DeveloperInput): Promise<void>;
  /** Team area: every project with its workflow state, newest change first. */
  adminSummaries(): Promise<{ slug: string; name: string; status: string; published: boolean; reviewStatus: "draft" | "ready"; updatedAt: Date }[]>;
  setPublished(slug: string, published: boolean): Promise<void>;
  setReviewStatus(slug: string, status: "draft" | "ready"): Promise<void>;
  upsertProject(p: ProjectInput): Promise<void>;
};

/** null → absent, so records match the import format. */
function opt<T>(v: T | null): T | undefined {
  return v === null ? undefined : v;
}

/** Drop undefined keys so a record compares equal to the parsed input it came from. */
function clean<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export async function createCatalogStore(url: string): Promise<CatalogStore> {
  const db = await getDb(url);

  async function developerId(slugValue: string): Promise<string> {
    const [row] = await db.select({ id: developers.id }).from(developers).where(eq(developers.slug, slugValue));
    if (!row) throw new Error(`Developer "${slugValue}" is not in the database. Import the developer first.`);
    return row.id;
  }

  return {
    async listProjects() {
      const [rows, prices, checks] = await Promise.all([
        db
          .select({ p: projects, developer: developers.slug })
          .from(projects)
          .innerJoin(developers, eq(projects.developerId, developers.id))
          .orderBy(asc(projects.name)),
        db.select().from(projectPrices).orderBy(asc(projectPrices.asOf), asc(projectPrices.price)),
        db.select().from(projectReraChecks).orderBy(asc(projectReraChecks.checkedOn)),
      ]);

      return rows.map(({ p, developer }) => {
        const own = prices.filter((x) => x.projectId === p.id);
        const latestAsOf = own.at(-1)?.asOf;
        const sheet = own.filter((x) => x.asOf === latestAsOf);
        const check = checks.filter((c) => c.projectId === p.id).at(-1);
        if (!sheet.length) throw new Error(`Project "${p.slug}" has no price sheet.`);

        return clean({
          slug: p.slug,
          name: p.name,
          developer,
          area: p.area,
          address: p.address,
          geo: p.lat !== null && p.lng !== null ? { lat: p.lat, lng: p.lng } : undefined,
          type: p.type as ProjectRecord["type"],
          status: p.status,
          published: p.published,
          sample: p.sample,
          partner: p.partner,
          summary: p.summary,
          background: opt(p.background),
          highlights: p.highlights,
          towers: p.towers.map((t) => clean(t)),
          booking: opt(p.booking),
          paymentPlan: p.paymentPlan,
          conditions: p.conditions,
          readyReckoner: p.readyReckoner ? clean(p.readyReckoner) : undefined,
          rera: check
            ? clean({
                numbers: p.reraNumbers,
                registeredOn: opt(p.reraRegisteredOn),
                originalCompletion: check.originalCompletion,
                currentCompletion: check.currentCompletion,
                extensions: check.extensions,
                unitsTotal: opt(check.unitsTotal),
                unitsBooked: opt(check.unitsBooked),
                complaints: opt(check.complaints),
                litigation: opt(check.litigation),
                progressPct: opt(check.progressPct),
                progressAsOf: opt(check.progressAsOf),
                checkedOn: check.checkedOn,
              })
            : clean({ numbers: p.reraNumbers, registeredOn: opt(p.reraRegisteredOn) }),
          developerPossession: opt(p.developerPossession),
          prices: clean({
            asOf: sheet[0]!.asOf,
            source: sheet[0]!.source,
            priceType: p.priceType as ProjectRecord["prices"]["priceType"],
            rows: sheet.map((r) =>
              clean({
                label: r.label,
                bhk: r.bhk,
                carpetSqft: r.carpetSqft,
                carpetSqftMax: opt(r.carpetSqftMax),
                price: r.price,
                priceMax: opt(r.priceMax),
                tower: opt(r.tower),
                soldOut: r.soldOut,
              }),
            ),
            parking: p.parking,
            otherCharges: p.otherCharges,
            maintenanceDeposit: p.maintenanceDeposit,
            maintenancePerMonth: opt(p.maintenancePerMonth),
          }),
          building: p.building ? clean(p.building) : undefined,
          commute: opt(p.commute),
          nearby: p.nearby,
          amenities: p.amenities,
          banks: p.banks,
          take: opt(p.take),
          siteVisitOn: opt(p.siteVisitOn),
          images: p.images,
          brochure: opt(p.brochure),
          updated: p.updatedOn,
        });
      });
    },

    async listDevelopers() {
      const [rows, deliveries] = await Promise.all([
        db.select().from(developers).orderBy(asc(developers.name)),
        db.select().from(developerDeliveries).orderBy(asc(developerDeliveries.promised)),
      ]);
      return rows.map((d) =>
        clean({
          slug: d.slug,
          name: d.name,
          sample: d.sample,
          founded: opt(d.founded),
          website: opt(d.website),
          about: d.about,
          promoterNames: d.promoterNames,
          pune: d.puneCompleted !== null && d.puneOngoing !== null ? { completed: d.puneCompleted, ongoing: d.puneOngoing } : undefined,
          deliveries: deliveries
            .filter((x) => x.developerId === d.id)
            .map((x) => clean({ project: x.project, promised: x.promised, delivered: opt(x.delivered) })),
          ourView: opt(d.ourView),
          updated: d.updatedOn,
        }),
      );
    },

    async priceHistory(projectSlug) {
      const rows = await db
        .select({ r: projectPrices })
        .from(projectPrices)
        .innerJoin(projects, eq(projectPrices.projectId, projects.id))
        .where(eq(projects.slug, projectSlug))
        .orderBy(asc(projectPrices.asOf), asc(projectPrices.price));
      const sheets: PriceSheet[] = [];
      for (const { r } of rows) {
        let sheet = sheets.at(-1);
        if (sheet?.asOf !== r.asOf) sheets.push((sheet = { asOf: r.asOf, source: r.source, rows: [] }));
        sheet.rows.push({ label: r.label, bhk: r.bhk, carpetSqft: r.carpetSqft, price: r.price, soldOut: r.soldOut });
      }
      return sheets;
    },

    async adminSummaries() {
      const rows = await db
        .select({ slug: projects.slug, name: projects.name, status: projects.status, published: projects.published, reviewStatus: projects.reviewStatus, updatedAt: projects.updatedAt })
        .from(projects)
        .orderBy(desc(projects.updatedAt));
      return rows.map((r) => ({ ...r, reviewStatus: r.reviewStatus === "ready" ? ("ready" as const) : ("draft" as const) }));
    },

    async setPublished(slug, published) {
      await db.update(projects).set({ published, updatedAt: new Date() }).where(eq(projects.slug, slug));
    },

    async setReviewStatus(slug, status) {
      await db.update(projects).set({ reviewStatus: status }).where(eq(projects.slug, slug));
    },

    async upsertDeveloper(d) {
      const values = {
        slug: d.slug,
        name: d.name,
        sample: d.sample,
        founded: d.founded ?? null,
        website: d.website ?? null,
        about: d.about,
        promoterNames: d.promoterNames,
        puneCompleted: d.pune?.completed ?? null,
        puneOngoing: d.pune?.ongoing ?? null,
        ourView: d.ourView ?? null,
        updatedOn: d.updated,
        updatedAt: new Date(),
      };
      const [row] = await db
        .insert(developers)
        .values(values)
        .onConflictDoUpdate({ target: developers.slug, set: values })
        .returning({ id: developers.id });
      // The delivery record is a list we restate in full each time, not history.
      await db.delete(developerDeliveries).where(eq(developerDeliveries.developerId, row!.id));
      if (d.deliveries.length) {
        await db.insert(developerDeliveries).values(
          d.deliveries.map((x) => ({ developerId: row!.id, project: x.project, promised: x.promised, delivered: x.delivered ?? null })),
        );
      }
    },

    async upsertProject(p) {
      const devId = await developerId(p.developer);
      const values = {
        slug: p.slug,
        name: p.name,
        developerId: devId,
        area: p.area,
        address: p.address,
        lat: p.geo?.lat ?? null,
        lng: p.geo?.lng ?? null,
        type: p.type,
        status: p.status,
        published: p.published,
        sample: p.sample,
        partner: p.partner,
        summary: p.summary,
        background: p.background ?? null,
        highlights: p.highlights,
        towers: p.towers,
        booking: p.booking ?? null,
        paymentPlan: p.paymentPlan,
        conditions: p.conditions,
        readyReckoner: p.readyReckoner ?? null,
        priceType: p.prices.priceType,
        reraNumbers: p.rera.numbers,
        reraRegisteredOn: p.rera.registeredOn ?? null,
        developerPossession: p.developerPossession ?? null,
        parking: p.prices.parking,
        otherCharges: p.prices.otherCharges,
        maintenanceDeposit: p.prices.maintenanceDeposit,
        maintenancePerMonth: p.prices.maintenancePerMonth ?? null,
        building: p.building ?? null,
        commute: p.commute ?? null,
        nearby: p.nearby,
        amenities: p.amenities,
        banks: p.banks,
        take: p.take ?? null,
        siteVisitOn: p.siteVisitOn ?? null,
        images: p.images,
        brochure: p.brochure ?? null,
        updatedOn: p.updated,
        updatedAt: new Date(),
      };
      const [row] = await db
        .insert(projects)
        .values(values)
        .onConflictDoUpdate({ target: projects.slug, set: values })
        .returning({ id: projects.id });
      const projectId = row!.id;

      // A price sheet is keyed by its date: re-importing the same date replaces it (a correction);
      // a new date adds a sheet and keeps the old ones as history.
      await db.delete(projectPrices).where(and(eq(projectPrices.projectId, projectId), eq(projectPrices.asOf, p.prices.asOf)));
      await db.insert(projectPrices).values(
        p.prices.rows.map((row) => ({
          projectId,
          asOf: p.prices.asOf,
          source: p.prices.source,
          label: row.label,
          bhk: row.bhk,
          carpetSqft: row.carpetSqft,
          carpetSqftMax: row.carpetSqftMax ?? null,
          price: row.price,
          priceMax: row.priceMax ?? null,
          tower: row.tower ?? null,
          soldOut: row.soldOut,
        })),
      );

      // MahaRERA checks are history: one row per check date. Pre-launch projects may have none yet.
      const r = p.rera;
      if (r.checkedOn && r.originalCompletion && r.currentCompletion) {
        const check = {
          projectId,
          checkedOn: r.checkedOn,
          originalCompletion: r.originalCompletion,
          currentCompletion: r.currentCompletion,
          extensions: r.extensions ?? 0,
          unitsTotal: r.unitsTotal ?? null,
          unitsBooked: r.unitsBooked ?? null,
          complaints: r.complaints ?? null,
          litigation: r.litigation ?? null,
          progressPct: r.progressPct ?? null,
          progressAsOf: r.progressAsOf ?? null,
        };
        await db
          .insert(projectReraChecks)
          .values(check)
          .onConflictDoUpdate({ target: [projectReraChecks.projectId, projectReraChecks.checkedOn], set: check });
      }
    },
  };
}
