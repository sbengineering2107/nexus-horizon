import remarkGfm from "remark-gfm";
import { defineCollection, defineConfig, s } from "velite";

export const SERVICE_SLUGS = ["new-projects", "ready-to-move", "resale", "commercial"] as const;

const services = defineCollection({
  name: "Service",
  pattern: "services/*.mdx",
  schema: s.object({
    slug: s.enum(SERVICE_SLUGS),
    title: s.string().min(3).max(80),
    summary: s.string().min(20).max(300),
    seoTitle: s.string().min(10).max(70),
    seoDescription: s.string().min(70).max(160),
    order: s.number().int(),
    updated: s.isodate(),
    faqs: s.array(s.object({ q: s.string().min(5), a: s.string().min(20) })).min(3),
    body: s.mdx(),
    /** Markdown source, for llms-full.txt. */
    raw: s.raw(),
  }),
});

const areas = defineCollection({
  name: "Area",
  pattern: "areas/*.json",
  schema: s.object({
    slug: s.string().regex(/^[a-z]+(-[a-z]+)*$/),
    name: s.string().min(3).max(40),
    zone: s.enum(["west", "east"]),
    order: s.number().int(),
    civicBody: s.enum(["PMC", "PCMC", "PMRDA", "Mixed"]),
    civicNote: s.string().min(10).max(260),
    summary: s.string().min(40).max(240),
    knownFor: s.array(s.string().min(5).max(110)).min(2).max(4),
    connectivity: s.array(s.string().min(5).max(120)).min(1).max(4),
    suits: s.string().min(20).max(180),
    nearby: s.array(s.string()).min(2).max(5),
    sources: s.array(s.string().url()).min(1),
    updated: s.isodate(),
  }),
});

export const BLOG_CATEGORIES = ["buying-guides", "costs-and-loans", "area-comparisons", "commercial-and-investment"] as const;
export const TOOL_SLUGS = [
  "loan-eligibility-calculator",
  "home-loan-calculator",
  "emi-calculator",
  "loan-transfer-calculator",
  "stamp-duty-calculator",
  "rental-yield-calculator",
] as const;

const posts = defineCollection({
  name: "Post",
  pattern: "blog/*.mdx",
  schema: s.object({
    slug: s.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: s.string().min(10).max(90),
    seoTitle: s.string().min(10).max(62),
    description: s.string().min(110).max(160),
    category: s.enum(BLOG_CATEGORIES),
    published: s.isodate(),
    updated: s.isodate(),
    summary: s.string().min(60).max(320),
    related: s
      .object({
        services: s.array(s.enum(SERVICE_SLUGS)).default([]),
        areas: s.array(s.string()).default([]),
        tools: s.array(s.enum(TOOL_SLUGS)).default([]),
      })
      .default({ services: [], areas: [], tools: [] }),
    faqs: s.array(s.object({ q: s.string().min(5), a: s.string().min(20) })).min(3).max(6),
    sources: s.array(s.string().url()).min(2),
    metadata: s.metadata(),
    body: s.mdx(),
    /** Markdown source, for llms-full.txt. */
    raw: s.raw(),
  }),
});

const yearMonth = () => s.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "use YYYY-MM");

/**
 * Developers and their projects. Files with `sample: true` are fictional demo data: they are shown only
 * when SHOW_SAMPLE_PROJECTS=1 outside production (see lib/projects/data.ts), never on the live site.
 */
const developers = defineCollection({
  name: "Developer",
  pattern: "developers/*.json",
  schema: s.object({
    slug: s.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    name: s.string().min(2).max(80),
    sample: s.boolean().default(false),
    founded: s.number().int().min(1900).max(2100).optional(),
    website: s.string().url().optional(),
    about: s.string().min(40).max(600),
    promoterNames: s.array(s.string().min(2)).default([]),
    pune: s.object({ completed: s.number().int().min(0), ongoing: s.number().int().min(0) }).optional(),
    /** Past Pune projects: promised vs actual completion, from MahaRERA. */
    deliveries: s
      .array(s.object({ project: s.string().min(2), promised: yearMonth(), delivered: yearMonth().optional() }))
      .default([]),
    ourView: s.string().min(40).max(800).optional(),
    updated: s.isodate(),
  }),
});

const projects = defineCollection({
  name: "Project",
  pattern: "projects/*.json",
  schema: s.object({
    slug: s.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    name: s.string().min(2).max(80),
    developer: s.string(),
    area: s.string(),
    address: s.string().min(5).max(200),
    geo: s.object({ lat: s.number(), lng: s.number() }).optional(),
    type: s.enum(["residential", "commercial"]).default("residential"),
    status: s.enum(["new-launch", "under-construction", "ready"]),
    /** Shown on the live site only when true (and not a sample). */
    published: s.boolean().default(false),
    sample: s.boolean().default(false),
    /** A developer Nexus Horizon works with as a channel partner; disclosed on the page. */
    partner: s.boolean().default(false),
    summary: s.string().min(40).max(300),
    rera: s.object({
      numbers: s.array(s.string().min(5)).min(1),
      registeredOn: s.isodate().optional(),
      originalCompletion: yearMonth(),
      currentCompletion: yearMonth(),
      extensions: s.number().int().min(0).default(0),
      unitsTotal: s.number().int().min(1).optional(),
      unitsBooked: s.number().int().min(0).optional(),
      complaints: s.number().int().min(0).optional(),
      litigation: s.boolean().optional(),
      progressPct: s.number().min(0).max(100).optional(),
      progressAsOf: s.isodate().optional(),
      checkedOn: s.isodate(),
    }),
    /** The developer's own target date, often earlier than the MahaRERA date. */
    developerPossession: yearMonth().optional(),
    prices: s.object({
      asOf: s.isodate(),
      source: s.string().min(3).max(120),
      rows: s
        .array(
          s.object({
            label: s.string().min(3).max(40),
            bhk: s.number().min(1).max(6),
            carpetSqft: s.number().int().min(200).max(10000),
            price: s.number().int().min(5_00_000),
            soldOut: s.boolean().default(false),
          }),
        )
        .min(1),
      parking: s.number().int().min(0).default(0),
      otherCharges: s.number().int().min(0).default(0),
      maintenanceDeposit: s.number().int().min(0).default(0),
      maintenancePerMonth: s.number().int().min(0).optional(),
    }),
    building: s.object({
      landAcres: s.number().positive(),
      towers: s.number().int().min(1),
      floors: s.string().min(1).max(30),
      units: s.number().int().min(1),
      flatsPerFloor: s.number().int().min(1).optional(),
      liftsPerTower: s.number().int().min(1).optional(),
      openSpacePct: s.number().min(0).max(100).optional(),
    }),
    commute: s
      .object({
        recordedOn: s.isodate(),
        items: s.array(s.object({ to: s.string().min(2), minutes: s.number().int().min(1), mode: s.enum(["car", "metro"]) })).min(1),
      })
      .optional(),
    nearby: s.object({ metro: s.string().optional(), schools: s.array(s.string()).default([]), hospitals: s.array(s.string()).default([]) }).default({ schools: [], hospitals: [] }),
    amenities: s.array(s.object({ group: s.string().min(2), items: s.array(s.string().min(2)).min(1) })).default([]),
    banks: s.array(s.string().min(2)).default([]),
    take: s.object({
      strengths: s.array(s.string().min(10).max(200)).min(1).max(4),
      watch: s.array(s.string().min(10).max(200)).min(1).max(4),
      bestFor: s.string().min(10).max(200),
      notFor: s.string().min(10).max(200),
      delayRisk: s.enum(["low", "medium", "high"]),
      delayRiskNote: s.string().min(10).max(240),
      by: s.string().min(3).max(80),
      reviewedOn: s.isodate(),
    }),
    siteVisitOn: s.isodate().optional(),
    images: s.array(s.object({ src: s.image(), alt: s.string().min(5).max(160) })).default([]),
    brochure: s.string().url().optional(),
    updated: s.isodate(),
  }),
});

export default defineConfig({
  mdx: { remarkPlugins: [remarkGfm] },
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { services, areas, posts, developers, projects },
  // Fail the build on any schema error instead of skipping the entry.
  strict: true,
});
