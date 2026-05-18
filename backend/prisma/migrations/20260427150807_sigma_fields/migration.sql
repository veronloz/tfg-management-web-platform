/*
  Warnings:

  - You are about to drop the column `call` on the `proposal` table. All the data in the column will be lost.
  - You are about to alter the column `offer_code` on the `proposal` table. The data in that column could be lost. The data in that column will be cast from `VarChar(50)` to `Int`.
  - The values [VALIDATED] on the enum `proposal_status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `proposal` DROP COLUMN `call`,
    ADD COLUMN `call_period` VARCHAR(50) NULL,
    ADD COLUMN `is_paid` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `required_knowledge` TEXT NULL,
    MODIFY `offer_code` INTEGER NULL,
    MODIFY `status` ENUM('PENDING_VALIDATION', 'REJECTED', 'WITHOUT_TUTOR', 'TUTOR_ASSIGNED', 'STUDENT_ASSIGNED') NOT NULL DEFAULT 'PENDING_VALIDATION';
