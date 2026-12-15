ALTER TYPE "public"."project_status" ADD VALUE 'pre-launch' BEFORE 'new-launch';--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "building" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "take" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "project_prices" ADD COLUMN "carpet_sqft_max" integer;--> statement-breakpoint
ALTER TABLE "project_prices" ADD COLUMN "price_max" bigint;--> statement-breakpoint
ALTER TABLE "project_prices" ADD COLUMN "tower" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "background" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "highlights" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "towers" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "booking" jsonb;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "payment_plan" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "conditions" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "price_type" text DEFAULT 'exact' NOT NULL;