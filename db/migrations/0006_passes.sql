CREATE TABLE "passes" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"until" timestamp with time zone NOT NULL,
	"cents" integer NOT NULL,
	"payment" text,
	"refunded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "passes_player" ON "passes" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "passes_payment" ON "passes" USING btree ("payment");