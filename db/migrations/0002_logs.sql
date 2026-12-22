CREATE TABLE "logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"visit" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"items" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "visit" uuid;--> statement-breakpoint
CREATE INDEX "logs_visit" ON "logs" USING btree ("visit");--> statement-breakpoint
CREATE INDEX "logs_created" ON "logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "sessions_visit" ON "sessions" USING btree ("visit");