-- 0003 — require a real affiliate agreement before a link renders
--
-- The affiliate disclosure text asserts a material connection with the vendor.
-- Rendering that for a vendor with no agreement is a false statement to the
-- reader, so a `partnered` flag now gates both the rendered block and the
-- /go redirect. Everything defaults to false and nothing is claimed until the
-- owner joins a program and supplies a real tracking URL.

ALTER TABLE `affiliate_programs` ADD COLUMN `partnered` integer DEFAULT false NOT NULL;
--> statement-breakpoint
UPDATE `affiliate_programs` SET `partnered` = 0;
