CREATE TABLE `registers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `registers_log` (
	`register_id` integer NOT NULL,
	`amount_ml` integer NOT NULL,
	`unit` text DEFAULT 'ml' NOT NULL,
	FOREIGN KEY (`register_id`) REFERENCES `registers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`goal` integer DEFAULT 2500 NOT NULL,
	`unit_selected` text DEFAULT 'ml' NOT NULL,
	`enable_reminder` integer DEFAULT false NOT NULL,
	`frequency` text DEFAULT 'fifteen_minutes',
	`wake_up_time` text DEFAULT (current_timestamp),
	`bed_time` text DEFAULT (current_timestamp)
);
