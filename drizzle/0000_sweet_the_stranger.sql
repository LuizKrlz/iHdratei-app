CREATE TABLE `registers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`goal_ml` integer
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
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`goal` integer DEFAULT 2500 NOT NULL,
	`unit_selected` text DEFAULT 'ml' NOT NULL
);
