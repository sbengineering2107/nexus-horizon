import {
  bigint,
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { FORM_TYPES, LEAD_STATUSES, SERVICE_SLUGS } from "./constants";

export { FORM_TYPES, LEAD_STATUSES, SERVICE_SLUGS };

export const serviceEnum = pgEnum("service", SERVICE_SLUGS);
export const formTypeEnum = pgEnum("form_type", FORM_TYPES);
export const leadStatusEnum = pgEnum("lead_status", LEAD_STATUSES);

/** One row per enquiry. Viewed and exported from the Neon console in Phase 1. */
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  name: text("name").notNull(),
  /** Normalised to +91XXXXXXXXXX. */
  phone: text("phone").notNull(),
  email: text("email"),
  service: serviceEnum("service"),
  area: text("area"),
  budgetRange: text("budget_range"),
  timeline: text("timeline"),
  message: text("message"),
  /** Project slug, for enquiries from a project page. */
  project: text("project"),
  /** Preferred site-visit date (YYYY-MM-DD), as the visitor gave it. */
  visitDate: text("visit_date"),
  formType: formTypeEnum("form_type").notNull(),
  sourcePage: text("source_page").notNull(),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  utmTerm: text("utm_term"),
  utmContent: text("utm_content"),
  gclid: text("gclid"),
  referrer: text("referrer"),
  landingPage: text("landing_page"),
  consentGiven: boolean("consent_given").notNull(),
  consentVersion: text("consent_version").notNull(),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
  status: leadStatusEnum("status").notNull().default("new"),
  notes: text("notes"),
});

export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;

/* ───────────────────────── Project listings ─────────────────────────
 * Developers and their projects, loaded from developer material by the import command
 * (scripts/import-catalog.ts). Prices and MahaRERA checks keep their history: a change adds
 * a row, and the site shows the latest one.
 */

export const projectStatusEnum = pgEnum("project_status", ["pre-launch", "new-launch", "under-construction", "ready"]);
export const delayRiskEnum = pgEnum("delay_risk", ["low", "medium", "high"]);

export type ProjectTake = {
  strengths: string[];
  watch: string[];
  bestFor: string;
  notFor: string;
  delayRisk: "low" | "medium" | "high";
  delayRiskNote: string;
  by: string;
  reviewedOn: string;
};
export type ProjectBuilding = {
  landAcres?: number;
  towers: number;
  floors?: string;
  units?: number;
  flatsPerFloor?: number;
  liftsPerTower?: number;
  openSpacePct?: number;
};
export type ProjectCommute = { recordedOn: string; items: { to: string; minutes: number; mode: "car" | "metro" }[] };
export type ProjectNearby = { metro?: string; schools: string[]; hospitals: string[] };
export type ProjectTower = {
  name: string;
  reraNumber?: string;
  possession?: string; // YYYY-MM
  status: "available" | "sold-out" | "pre-launch";
  note?: string;
};
export type ProjectBooking = { tokens: { label: string; amount: number }[]; note?: string };
export type PaymentStage = { stage: string; pct: number };
export type ProjectImageRef = { url: string; alt: string; width: number; height: number };

export const developers = pgTable("developers", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  sample: boolean("sample").notNull().default(false),
  founded: integer("founded"),
  website: text("website"),
  about: text("about").notNull(),
  promoterNames: jsonb("promoter_names").$type<string[]>().notNull().default([]),
  puneCompleted: integer("pune_completed"),
  puneOngoing: integer("pune_ongoing"),
  ourView: text("our_view"),
  /** When the facts were last revised (shown on the page and in the sitemap). */
  updatedOn: date("updated_on").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Past projects of a developer: completion promised to MahaRERA vs actual. */
export const developerDeliveries = pgTable(
  "developer_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    developerId: uuid("developer_id")
      .notNull()
      .references(() => developers.id, { onDelete: "cascade" }),
    project: text("project").notNull(),
    promised: text("promised").notNull(), // YYYY-MM
    delivered: text("delivered"), // YYYY-MM, null while not delivered
  },
  (t) => [uniqueIndex("developer_deliveries_dev_project").on(t.developerId, t.project)],
);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    developerId: uuid("developer_id")
      .notNull()
      .references(() => developers.id),
    area: text("area").notNull(), // area guide slug, e.g. "baner"
    address: text("address").notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    type: text("type").notNull().default("residential"),
    status: projectStatusEnum("status").notNull(),
    published: boolean("published").notNull().default(false),
    sample: boolean("sample").notNull().default(false),
    partner: boolean("partner").notNull().default(false),
    summary: text("summary").notNull(),
    /** Longer project background: the township, phase, what makes it different. */
    background: text("background"),
    highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
    /** Towers or phases, each with its own MahaRERA number and possession where known. */
    towers: jsonb("towers").$type<ProjectTower[]>().notNull().default([]),
    booking: jsonb("booking").$type<ProjectBooking>(),
    paymentPlan: jsonb("payment_plan").$type<PaymentStage[]>().notNull().default([]),
    /** Developer conditions and charges worth knowing (advance maintenance, loan bank rules…). */
    conditions: jsonb("conditions").$type<string[]>().notNull().default([]),
    /** exact | onwards | launch | negotiable — how firm the price sheet is. */
    priceType: text("price_type").notNull().default("exact"),
    reraNumbers: jsonb("rera_numbers").$type<string[]>().notNull(),
    reraRegisteredOn: date("rera_registered_on"),
    developerPossession: text("developer_possession"), // YYYY-MM
    parking: integer("parking").notNull().default(0),
    otherCharges: integer("other_charges").notNull().default(0),
    maintenanceDeposit: integer("maintenance_deposit").notNull().default(0),
    maintenancePerMonth: integer("maintenance_per_month"),
    building: jsonb("building").$type<ProjectBuilding>(),
    commute: jsonb("commute").$type<ProjectCommute>(),
    nearby: jsonb("nearby").$type<ProjectNearby>().notNull().default({ schools: [], hospitals: [] }),
    amenities: jsonb("amenities").$type<{ group: string; items: string[] }[]>().notNull().default([]),
    banks: jsonb("banks").$type<string[]>().notNull().default([]),
    take: jsonb("take").$type<ProjectTake>(),
    siteVisitOn: date("site_visit_on"),
    images: jsonb("images").$type<ProjectImageRef[]>().notNull().default([]),
    brochure: text("brochure"),
    /** Team workflow: draft → ready (for the owner to review). Publishing is the `published` flag. */
    reviewStatus: text("review_status").notNull().default("draft"),
    /** When the facts were last revised (shown on the page and in the sitemap). */
    updatedOn: date("updated_on").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("projects_area").on(t.area), index("projects_developer").on(t.developerId)],
);

/**
 * A price sheet: one row per flat type per price-sheet date. The site shows the latest date's
 * rows; older dates stay as price history.
 */
export const projectPrices = pgTable(
  "project_prices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    asOf: date("as_of").notNull(),
    source: text("source").notNull(),
    label: text("label").notNull(),
    bhk: doublePrecision("bhk").notNull(),
    carpetSqft: integer("carpet_sqft").notNull(),
    /** Upper end when the carpet area is a range (e.g. 1162–1218 sq ft). */
    carpetSqftMax: integer("carpet_sqft_max"),
    price: bigint("price", { mode: "number" }).notNull(),
    /** Upper end when the price varies by floor or unit. */
    priceMax: bigint("price_max", { mode: "number" }),
    tower: text("tower"),
    soldOut: boolean("sold_out").notNull().default(false),
  },
  (t) => [uniqueIndex("project_prices_unique").on(t.projectId, t.asOf, t.label)],
);

/** What MahaRERA showed on a given day. The site shows the latest check; earlier ones are history. */
export const projectReraChecks = pgTable(
  "project_rera_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    checkedOn: date("checked_on").notNull(),
    originalCompletion: text("original_completion").notNull(), // YYYY-MM
    currentCompletion: text("current_completion").notNull(), // YYYY-MM
    extensions: integer("extensions").notNull().default(0),
    unitsTotal: integer("units_total"),
    unitsBooked: integer("units_booked"),
    complaints: integer("complaints"),
    litigation: boolean("litigation"),
    progressPct: doublePrecision("progress_pct"),
    progressAsOf: date("progress_as_of"),
  },
  (t) => [uniqueIndex("project_rera_checks_unique").on(t.projectId, t.checkedOn)],
);

export type Developer = typeof developers.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type ProjectPrice = typeof projectPrices.$inferSelect;
export type ProjectReraCheck = typeof projectReraChecks.$inferSelect;

/* ───────────────────────── Team admin area ─────────────────────────
 * Sign-in is by one-time emailed link; only hashes of tokens are stored.
 */
export const adminRoleEnum = pgEnum("admin_role", ["owner", "editor"]);

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  role: adminRoleEnum("role").notNull().default("editor"),
  disabled: boolean("disabled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const adminLoginTokens = pgTable("admin_login_tokens", {
  tokenHash: text("token_hash").primaryKey(),
  email: text("email").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
});

export const adminSessions = pgTable("admin_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
