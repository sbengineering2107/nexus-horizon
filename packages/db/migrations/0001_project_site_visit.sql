ALTER TYPE "public"."form_type" ADD VALUE 'site-visit';--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "project" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "visit_date" text;