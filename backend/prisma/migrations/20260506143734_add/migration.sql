/*
  Warnings:

  - You are about to drop the column `averageGrade` on the `tfg_selection` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `tfg_selection` DROP COLUMN `averageGrade`;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `averageGrade` DECIMAL(4, 2) NULL;
