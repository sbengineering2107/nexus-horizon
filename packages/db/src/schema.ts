import { boolean, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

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
