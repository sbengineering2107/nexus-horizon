CREATE TYPE "public"."delay_risk" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."project_status" AS ENUM('new-launch', 'under-construction', 'ready');--> statement-breakpoint
CREATE TABLE "developer_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"developer_id" uuid NOT NULL,
	"project" text NOT NULL,
	"promised" text NOT NULL,
	"delivered" text
);
--> statement-breakpoint
CREATE TABLE "developers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"sample" boolean DEFAULT false NOT NULL,
	"founded" integer,
	"website" text,
	"about" text NOT NULL,
	"promoter_names" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"pune_completed" integer,
	"pune_ongoing" integer,
	"our_view" text,
	"updated_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "developers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "project_prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"as_of" date NOT NULL,
	"source" text NOT NULL,
	"label" text NOT NULL,
	"bhk" double precision NOT NULL,
	"carpet_sqft" integer NOT NULL,
	"price" bigint NOT NULL,
	"sold_out" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_rera_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"checked_on" date NOT NULL,
	"original_completion" text NOT NULL,
	"current_completion" text NOT NULL,
	"extensions" integer DEFAULT 0 NOT NULL,
	"units_total" integer,
	"units_booked" integer,
	"complaints" integer,
	"litigation" boolean,
	"progress_pct" double precision,
	"progress_as_of" date
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"developer_id" uuid NOT NULL,
	"area" text NOT NULL,
	"address" text NOT NULL,
	"lat" double precision,
	"lng" double precision,
	"type" text DEFAULT 'residential' NOT NULL,
	"status" "project_status" NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"sample" boolean DEFAULT false NOT NULL,
	"partner" boolean DEFAULT false NOT NULL,
	"summary" text NOT NULL,
	"rera_numbers" jsonb NOT NULL,
	"rera_registered_on" date,
	"developer_possession" text,
	"parking" integer DEFAULT 0 NOT NULL,
	"other_charges" integer DEFAULT 0 NOT NULL,
	"maintenance_deposit" integer DEFAULT 0 NOT NULL,
	"maintenance_per_month" integer,
	"building" jsonb NOT NULL,
	"commute" jsonb,
	"nearby" jsonb DEFAULT '{"schools":[],"hospitals":[]}'::jsonb NOT NULL,
	"amenities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"banks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"take" jsonb NOT NULL,
	"site_visit_on" date,
	"images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"brochure" text,
	"updated_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "developer_deliveries" ADD CONSTRAINT "developer_deliveries_developer_id_developers_id_fk" FOREIGN KEY ("developer_id") REFERENCES "public"."developers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_prices" ADD CONSTRAINT "project_prices_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_rera_checks" ADD CONSTRAINT "project_rera_checks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_developer_id_developers_id_fk" FOREIGN KEY ("developer_id") REFERENCES "public"."developers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "developer_deliveries_dev_project" ON "developer_deliveries" USING btree ("developer_id","project");--> statement-breakpoint
CREATE UNIQUE INDEX "project_prices_unique" ON "project_prices" USING btree ("project_id","as_of","label");--> statement-breakpoint
CREATE UNIQUE INDEX "project_rera_checks_unique" ON "project_rera_checks" USING btree ("project_id","checked_on");--> statement-breakpoint
CREATE INDEX "projects_area" ON "projects" USING btree ("area");--> statement-breakpoint
CREATE INDEX "projects_developer" ON "projects" USING btree ("developer_id");