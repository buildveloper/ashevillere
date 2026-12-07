-- 0005 — durable auth rate limiting
-- Replaces the in-memory limiter in proxy.ts, which never accumulated because
-- the module was re-instantiated per request. Keyed by a salted hash of the
-- client IP, never the address itself.

CREATE TABLE `auth_rate_limits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `auth_rate_key_created_idx` ON `auth_rate_limits` (`key`,`created_at`);
--> statement-breakpoint
CREATE INDEX `auth_rate_created_idx` ON `auth_rate_limits` (`created_at`);
