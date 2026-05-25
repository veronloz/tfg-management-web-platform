/*
  Warnings:

  - A unique constraint covering the columns `[offer_code]` on the table `proposal` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `proposal_offer_code_key` ON `proposal`(`offer_code`);
