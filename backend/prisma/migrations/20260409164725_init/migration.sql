-- CreateTable
CREATE TABLE `mention` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `mention_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `NIU` VARCHAR(20) NOT NULL,
    `role` ENUM('STUDENT', 'PROFESSOR', 'COORDINATOR') NOT NULL,
    `mention_id` INTEGER NULL,
    `assigned_proposal_id` INTEGER NULL,

    UNIQUE INDEX `user_email_key`(`email`),
    UNIQUE INDEX `user_NIU_key`(`NIU`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `professor_mention` (
    `professor_id` INTEGER NOT NULL,
    `mention_id` INTEGER NOT NULL,

    PRIMARY KEY (`professor_id`, `mention_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `proposal` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `offer_code` VARCHAR(50) NULL,
    `offer_origin` VARCHAR(100) NULL,
    `call` VARCHAR(50) NULL,
    `academic_year` VARCHAR(10) NOT NULL,
    `period` VARCHAR(50) NULL,
    `offer_period` VARCHAR(50) NULL,
    `subject_type` VARCHAR(100) NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NOT NULL,
    `max_slots` INTEGER NOT NULL DEFAULT 1,
    `assigned_slots` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('PENDING_VALIDATION', 'VALIDATED', 'REJECTED', 'WITHOUT_TUTOR', 'TUTOR_ASSIGNED', 'STUDENT_ASSIGNED') NOT NULL DEFAULT 'PENDING_VALIDATION',
    `is_group` BOOLEAN NOT NULL DEFAULT false,
    `department` VARCHAR(150) NULL,
    `institution` VARCHAR(150) NULL,
    `rejection_reason` TEXT NULL,
    `mention_id` INTEGER NOT NULL,
    `tutor_id` INTEGER NULL,
    `creator_id` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tfg_selection` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `student_id` INTEGER NOT NULL,
    `proposal_id` INTEGER NOT NULL,
    `priority` INTEGER NOT NULL,
    `comment` TEXT NULL,

    UNIQUE INDEX `tfg_selection_student_id_proposal_id_key`(`student_id`, `proposal_id`),
    UNIQUE INDEX `tfg_selection_student_id_priority_key`(`student_id`, `priority`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user` ADD CONSTRAINT `user_mention_id_fkey` FOREIGN KEY (`mention_id`) REFERENCES `mention`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user` ADD CONSTRAINT `user_assigned_proposal_id_fkey` FOREIGN KEY (`assigned_proposal_id`) REFERENCES `proposal`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `professor_mention` ADD CONSTRAINT `professor_mention_professor_id_fkey` FOREIGN KEY (`professor_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `professor_mention` ADD CONSTRAINT `professor_mention_mention_id_fkey` FOREIGN KEY (`mention_id`) REFERENCES `mention`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `proposal` ADD CONSTRAINT `proposal_mention_id_fkey` FOREIGN KEY (`mention_id`) REFERENCES `mention`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `proposal` ADD CONSTRAINT `proposal_tutor_id_fkey` FOREIGN KEY (`tutor_id`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `proposal` ADD CONSTRAINT `proposal_creator_id_fkey` FOREIGN KEY (`creator_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tfg_selection` ADD CONSTRAINT `tfg_selection_student_id_fkey` FOREIGN KEY (`student_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tfg_selection` ADD CONSTRAINT `tfg_selection_proposal_id_fkey` FOREIGN KEY (`proposal_id`) REFERENCES `proposal`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
