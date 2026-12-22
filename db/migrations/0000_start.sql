CREATE TABLE "answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ride_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"prompt_id" text,
	"asked" text DEFAULT '' NOT NULL,
	"text" text NOT NULL,
	"reply" text DEFAULT '' NOT NULL,
	"typed" boolean DEFAULT false NOT NULL,
	"theme" text,
	"absurd" real,
	"convincing" real,
	"taxi" real,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nickname" text,
	"country" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prompts" (
	"id" text PRIMARY KEY NOT NULL,
	"el" text NOT NULL,
	"en" text DEFAULT '' NOT NULL,
	"start_el" text DEFAULT '' NOT NULL,
	"start_en" text DEFAULT '' NOT NULL,
	"moment" text DEFAULT 'any' NOT NULL,
	"old" boolean DEFAULT false NOT NULL,
	"tourist" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'on' NOT NULL,
	"source" text DEFAULT 'own' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rides" (
	"id" uuid PRIMARY KEY NOT NULL,
	"session_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"outcome" text DEFAULT 'riding' NOT NULL,
	"passenger" text DEFAULT '' NOT NULL,
	"voice" text DEFAULT '' NOT NULL,
	"tourist" boolean DEFAULT false NOT NULL,
	"destination" text DEFAULT '' NOT NULL,
	"seconds" integer,
	"km" real,
	"fare" real,
	"tip" real,
	"story" real,
	"cut" real,
	"stars" real,
	"times" real,
	"transcript" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"absurd" integer,
	"convincing" integer,
	"taxi" integer,
	"funny" integer,
	"mean" boolean,
	"score" real,
	"title" text,
	"remark" text
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"player_id" uuid NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seconds" integer DEFAULT 0 NOT NULL,
	"km" real DEFAULT 0 NOT NULL,
	"touch" boolean DEFAULT false NOT NULL,
	"quality" text,
	"frame_ms" real,
	"load_ms" integer,
	"hour" real,
	"weather" text
);
--> statement-breakpoint
CREATE TABLE "usage" (
	"day" date NOT NULL,
	"key" text NOT NULL,
	"n" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "usage_day_key_pk" PRIMARY KEY("day","key")
);
--> statement-breakpoint
ALTER TABLE "answers" ADD CONSTRAINT "answers_ride_id_rides_id_fk" FOREIGN KEY ("ride_id") REFERENCES "public"."rides"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answers" ADD CONSTRAINT "answers_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "answers" ADD CONSTRAINT "answers_prompt_id_prompts_id_fk" FOREIGN KEY ("prompt_id") REFERENCES "public"."prompts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rides" ADD CONSTRAINT "rides_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rides" ADD CONSTRAINT "rides_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "answers_ride" ON "answers" USING btree ("ride_id");--> statement-breakpoint
CREATE INDEX "answers_player" ON "answers" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "answers_prompt" ON "answers" USING btree ("prompt_id");--> statement-breakpoint
CREATE INDEX "rides_player" ON "rides" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "rides_started" ON "rides" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "rides_score" ON "rides" USING btree ("score");--> statement-breakpoint
CREATE INDEX "sessions_player" ON "sessions" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "sessions_started" ON "sessions" USING btree ("started_at");