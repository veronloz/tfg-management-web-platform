/*
  Warnings:

  - You are about to drop the column `comment` on the `tfg_selection` table. All the data in the column will be lost.
  - Added the required column `averageGrade` to the `tfg_selection` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `tfg_selection` DROP COLUMN `comment`,
    ADD COLUMN `averageGrade` DECIMAL(4, 2) NOT NULL,
    ADD COLUMN `motivation` TEXT NULL;
