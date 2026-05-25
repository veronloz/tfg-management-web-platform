/*
  Warnings:

  - You are about to drop the column `call` on the `proposal` table. All the data in the column will be lost.
  - You are about to alter the column `offer_code` on the `proposal` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.

*/
-- AlterTable
ALTER TABLE "user" ADD COLUMN "average_grade" REAL;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_proposal" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "offer_code" INTEGER,
    "offer_origin" TEXT,
    "call_period" TEXT,
    "academic_year" TEXT NOT NULL,
    "period" TEXT,
    "offer_period" TEXT,
    "subject_type" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "required_knowledge" TEXT,
    "max_slots" INTEGER NOT NULL DEFAULT 1,
    "assigned_slots" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING_VALIDATION',
    "is_group" BOOLEAN NOT NULL DEFAULT false,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "department" TEXT,
    "institution" TEXT,
    "rejection_reason" TEXT,
    "mention_id" INTEGER NOT NULL,
    "tutor_id" INTEGER,
    "creator_id" INTEGER NOT NULL,
    CONSTRAINT "proposal_mention_id_fkey" FOREIGN KEY ("mention_id") REFERENCES "mention" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "proposal_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "proposal_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_proposal" ("academic_year", "assigned_slots", "creator_id", "department", "description", "id", "institution", "is_group", "max_slots", "mention_id", "offer_code", "offer_origin", "offer_period", "period", "rejection_reason", "status", "subject_type", "title", "tutor_id") SELECT "academic_year", "assigned_slots", "creator_id", "department", "description", "id", "institution", "is_group", "max_slots", "mention_id", "offer_code", "offer_origin", "offer_period", "period", "rejection_reason", "status", "subject_type", "title", "tutor_id" FROM "proposal";
DROP TABLE "proposal";
ALTER TABLE "new_proposal" RENAME TO "proposal";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
