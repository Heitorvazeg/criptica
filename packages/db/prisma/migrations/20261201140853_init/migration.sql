-- CreateEnum
CREATE TYPE "ClueStatus" AS ENUM ('draft', 'review', 'approved', 'scheduled');

-- CreateEnum
CREATE TYPE "PlayOutcome" AS ENUM ('solved', 'revealed');

-- CreateTable
CREATE TABLE "clues" (
    "id" SERIAL NOT NULL,
    "number" INTEGER NOT NULL,
    "publish_date" DATE,
    "text" TEXT NOT NULL,
    "enumeration" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "answer_norm" TEXT NOT NULL,
    "types" TEXT[],
    "difficulty" SMALLINT NOT NULL,
    "annotations" JSONB NOT NULL DEFAULT '[]',
    "hints" JSONB NOT NULL DEFAULT '{}',
    "explanation" TEXT NOT NULL,
    "status" "ClueStatus" NOT NULL DEFAULT 'draft',
    "author" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plays" (
    "id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "clue_id" INTEGER NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMP(3),
    "outcome" "PlayOutcome",
    "hints_used" SMALLINT NOT NULL DEFAULT 0,
    "letters_revealed" SMALLINT NOT NULL DEFAULT 0,
    "wrong_guesses" INTEGER NOT NULL DEFAULT 0,
    "duration_ms" INTEGER,
    "from_archive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "plays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guesses" (
    "id" BIGSERIAL NOT NULL,
    "play_id" UUID NOT NULL,
    "guess_norm" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guesses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clue_daily_stats" (
    "clue_id" INTEGER NOT NULL,
    "players" INTEGER NOT NULL,
    "solved" INTEGER NOT NULL,
    "revealed" INTEGER NOT NULL,
    "avg_hints" DOUBLE PRECISION,
    "median_ms" INTEGER,
    "stars" JSONB NOT NULL,
    "top_wrong" JSONB NOT NULL,
    "refreshed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clue_daily_stats_pkey" PRIMARY KEY ("clue_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clues_number_key" ON "clues"("number");

-- CreateIndex
CREATE UNIQUE INDEX "clues_publish_date_key" ON "clues"("publish_date");

-- CreateIndex
CREATE INDEX "plays_clue_id_outcome_idx" ON "plays"("clue_id", "outcome");

-- CreateIndex
CREATE INDEX "plays_player_id_started_at_idx" ON "plays"("player_id", "started_at");

-- CreateIndex
CREATE UNIQUE INDEX "plays_player_id_clue_id_key" ON "plays"("player_id", "clue_id");

-- CreateIndex
CREATE INDEX "guesses_play_id_idx" ON "guesses"("play_id");

-- AddForeignKey
ALTER TABLE "plays" ADD CONSTRAINT "plays_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plays" ADD CONSTRAINT "plays_clue_id_fkey" FOREIGN KEY ("clue_id") REFERENCES "clues"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guesses" ADD CONSTRAINT "guesses_play_id_fkey" FOREIGN KEY ("play_id") REFERENCES "plays"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clue_daily_stats" ADD CONSTRAINT "clue_daily_stats_clue_id_fkey" FOREIGN KEY ("clue_id") REFERENCES "clues"("id") ON DELETE CASCADE ON UPDATE CASCADE;
