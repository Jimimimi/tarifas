ALTER TABLE "sessions" ADD COLUMN "x" integer;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "z" integer;--> statement-breakpoint
CREATE INDEX "sessions_seen" ON "sessions" USING btree ("seen_at");