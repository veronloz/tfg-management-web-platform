/*
  Warnings:

  - You are about to drop the column `comment` on the `tfg_selection` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_tfg_selection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "student_id" INTEGER NOT NULL,
    "proposal_id" INTEGER NOT NULL,
    "priority" INTEGER NOT NULL,
    "motivation" TEXT,
    CONSTRAINT "tfg_selection_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tfg_selection_proposal_id_fkey" FOREIGN KEY ("proposal_id") REFERENCES "proposal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_tfg_selection" ("id", "priority", "proposal_id", "student_id") SELECT "id", "priority", "proposal_id", "student_id" FROM "tfg_selection";
DROP TABLE "tfg_selection";
ALTER TABLE "new_tfg_selection" RENAME TO "tfg_selection";
CREATE UNIQUE INDEX "tfg_selection_student_id_proposal_id_key" ON "tfg_selection"("student_id", "proposal_id");
CREATE UNIQUE INDEX "tfg_selection_student_id_priority_key" ON "tfg_selection"("student_id", "priority");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
