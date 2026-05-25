-- AlterTable: update proposal status enum to match current schema
ALTER TABLE `proposal` MODIFY `status` ENUM('PENDING', 'REJECTED', 'TO_BE_CORRECTED', 'OPEN_FOR_TUTORING', 'OPEN_FOR_INSCRIPTION', 'CLOSED') NOT NULL DEFAULT 'PENDING';
