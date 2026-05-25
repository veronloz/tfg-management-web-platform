-- CreateTable
CREATE TABLE "mention" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "user" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "NIU" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "mention_id" INTEGER,
    "assigned_proposal_id" INTEGER,
    CONSTRAINT "user_mention_id_fkey" FOREIGN KEY ("mention_id") REFERENCES "mention" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "user_assigned_proposal_id_fkey" FOREIGN KEY ("assigned_proposal_id") REFERENCES "proposal" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "professor_mention" (
    "professor_id" INTEGER NOT NULL,
    "mention_id" INTEGER NOT NULL,

    PRIMARY KEY ("professor_id", "mention_id"),
    CONSTRAINT "professor_mention_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "professor_mention_mention_id_fkey" FOREIGN KEY ("mention_id") REFERENCES "mention" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "proposal" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "offer_code" TEXT,
    "offer_origin" TEXT,
    "call" TEXT,
    "academic_year" TEXT NOT NULL,
    "period" TEXT,
    "offer_period" TEXT,
    "subject_type" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "max_slots" INTEGER NOT NULL DEFAULT 1,
    "assigned_slots" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING_VALIDATION',
    "is_group" BOOLEAN NOT NULL DEFAULT false,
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

-- CreateTable
CREATE TABLE "tfg_selection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "student_id" INTEGER NOT NULL,
    "proposal_id" INTEGER NOT NULL,
    "priority" INTEGER NOT NULL,
    "comment" TEXT,
    CONSTRAINT "tfg_selection_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "user" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tfg_selection_proposal_id_fkey" FOREIGN KEY ("proposal_id") REFERENCES "proposal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "mention_name_key" ON "mention"("name");

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_NIU_key" ON "user"("NIU");

-- CreateIndex
CREATE UNIQUE INDEX "tfg_selection_student_id_proposal_id_key" ON "tfg_selection"("student_id", "proposal_id");

-- CreateIndex
CREATE UNIQUE INDEX "tfg_selection_student_id_priority_key" ON "tfg_selection"("student_id", "priority");
