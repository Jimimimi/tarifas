CREATE TABLE "waits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"place" integer NOT NULL,
	"told_from" integer NOT NULL,
	"told_to" integer NOT NULL,
	"minutes" real NOT NULL
);
