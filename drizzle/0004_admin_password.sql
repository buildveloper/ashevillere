-- 0004 — password sign-in for the admin account
-- Adds a bcrypt hash plus a durable lockout counter to the existing user row.
-- Magic link remains the fallback, so password_hash starts null and only the
-- operator's set-password script populates it.
-- There is no public signup. ADMIN_EMAILS still decides who may reach /admin
-- — a password authenticates but does not authorize.

ALTER TABLE `user` ADD COLUMN `password_hash` text;
--> statement-breakpoint
ALTER TABLE `user` ADD COLUMN `failed_attempts` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `user` ADD COLUMN `locked_until` integer;
