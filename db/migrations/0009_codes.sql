ALTER TABLE "passes" ALTER COLUMN "until" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "passes" ADD COLUMN "code" text;--> statement-breakpoint
ALTER TABLE "passes" ADD COLUMN "kind" text DEFAULT 'paid' NOT NULL;--> statement-breakpoint
ALTER TABLE "passes" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "passes" ADD COLUMN "hours" integer DEFAULT 24 NOT NULL;--> statement-breakpoint
ALTER TABLE "passes" ADD CONSTRAINT "passes_code_unique" UNIQUE("code");