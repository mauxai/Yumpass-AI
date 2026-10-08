-- SQL Migration: Add columns for Daily Free Credits and Purchased Credits
-- Run this query on your MySQL database if not using `npx prisma db push`.

ALTER TABLE `users` 
  ADD COLUMN `purchased_credits` INT NOT NULL DEFAULT 0 AFTER `credits_reset_at`,
  ADD COLUMN `daily_credits_used` INT NOT NULL DEFAULT 0 AFTER `purchased_credits`;

-- Optional backfill: If existing users have credits_total > 10, initialize their purchased_credits
UPDATE `users` 
  SET `purchased_credits` = GREATEST(0, `credits_total` - 10) 
  WHERE `credits_total` > 10 AND `purchased_credits` = 0;
