CREATE TABLE `data_points` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`machine_id` text NOT NULL,
	`timestamp` integer NOT NULL,
	`key` text NOT NULL,
	`value` text NOT NULL,
	`unit` text
);
--> statement-breakpoint
CREATE TABLE `machine_status` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`machine_id` text NOT NULL,
	`timestamp` integer NOT NULL,
	`running` integer NOT NULL,
	`spindle_speed` real,
	`feed_rate` real,
	`program_number` text,
	`tool_number` integer,
	`alarm_code` text,
	`alarm_message` text
);
