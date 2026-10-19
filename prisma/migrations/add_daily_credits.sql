-- SQL Migration: Ensure Daily Free Credits column and defaults match prisma/schema/user.prisma
-- Run this query on your MySQL database if not using `npx prisma db push`.

ALTER TABLE `users`
  MODIFY COLUMN `credits_total` INT NOT NULL DEFAULT 10,
  MODIFY COLUMN `credits_used` INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `credits_reset_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) AFTER `credits_total`;
