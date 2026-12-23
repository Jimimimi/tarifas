CREATE TABLE "ads" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"shown" boolean DEFAULT true NOT NULL,
	"type" text,
	"hash" text,
	"picture" "bytea",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "ads_hash" ON "ads" USING btree ("hash");