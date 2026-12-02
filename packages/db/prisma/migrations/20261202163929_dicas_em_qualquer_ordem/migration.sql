-- AlterTable
ALTER TABLE "plays" ADD COLUMN     "hint_steps" SMALLINT[] DEFAULT ARRAY[]::SMALLINT[];

-- Partidas antigas abriam as dicas em ordem: 1..hints_used
UPDATE "plays"
SET "hint_steps" = ARRAY(SELECT generate_series(1, "hints_used"))::SMALLINT[]
WHERE "hints_used" > 0;
