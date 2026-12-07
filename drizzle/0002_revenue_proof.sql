-- 0002 — revenue-proof data model
-- Removes the retired Pro-tier subscription and adds the tables that make
-- demand and revenue auditable: directory providers, persisted leads,
-- affiliate programs and clicks, and a double-opt-in newsletter list.
-- Compliance: `leads` has no price, value, commission, or outcome column and
-- must never gain one (NC G.S. 93A-2(a) / 93A-6(a)(9)).

DROP TABLE IF EXISTS `pro_subscriptions`;
--> statement-breakpoint
ALTER TABLE `user` DROP COLUMN `pro`;
--> statement-breakpoint
ALTER TABLE `sponsors` ADD COLUMN `provider_id` text;
--> statement-breakpoint
CREATE TABLE `providers` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`brokerage` text,
	`license_number` text,
	`email` text,
	`phone` text,
	`website` text,
	`photo_url` text,
	`bio` text,
	`specialties` text,
	`service_areas` text,
	`tier` text DEFAULT 'free' NOT NULL,
	`featured_until` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `providers_slug_unique` ON `providers` (`slug`);
--> statement-breakpoint
CREATE INDEX `providers_category_idx` ON `providers` (`category`);
--> statement-breakpoint
CREATE INDEX `providers_status_idx` ON `providers` (`status`);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`phone` text,
	`message` text,
	`source` text NOT NULL,
	`source_path` text,
	`address` text,
	`zip` text,
	`context_panels` text,
	`provider_id` text,
	`status` text DEFAULT 'new' NOT NULL,
	`consent_at` integer,
	`ip_hash` text
);
--> statement-breakpoint
CREATE INDEX `leads_created_at_idx` ON `leads` (`created_at`);
--> statement-breakpoint
CREATE INDEX `leads_source_idx` ON `leads` (`source`);
--> statement-breakpoint
CREATE INDEX `leads_status_idx` ON `leads` (`status`);
--> statement-breakpoint
CREATE INDEX `leads_provider_idx` ON `leads` (`provider_id`);
--> statement-breakpoint
CREATE TABLE `affiliate_programs` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`url_template` text NOT NULL,
	`disclosure` text,
	`priority` integer DEFAULT 100 NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `affiliate_programs_slug_unique` ON `affiliate_programs` (`slug`);
--> statement-breakpoint
CREATE TABLE `affiliate_clicks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`program_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`path` text,
	`placement` text,
	`session_hash` text,
	`referrer` text
);
--> statement-breakpoint
CREATE INDEX `affiliate_clicks_program_idx` ON `affiliate_clicks` (`program_id`);
--> statement-breakpoint
CREATE INDEX `affiliate_clicks_created_at_idx` ON `affiliate_clicks` (`created_at`);
--> statement-breakpoint
CREATE TABLE `newsletter_subscribers` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` integer NOT NULL,
	`confirmed_at` integer,
	`confirm_token` text NOT NULL,
	`unsubscribe_token` text NOT NULL,
	`source` text,
	`zip` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `newsletter_subscribers_email_unique` ON `newsletter_subscribers` (`email`);
--> statement-breakpoint
CREATE INDEX `newsletter_confirmed_idx` ON `newsletter_subscribers` (`confirmed_at`);
