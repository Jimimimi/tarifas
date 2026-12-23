CREATE TABLE "crowd" (
	"at" timestamp with time zone PRIMARY KEY NOT NULL,
	"free" integer NOT NULL,
	"paid" integer NOT NULL,
	"waiting" integer NOT NULL
);
