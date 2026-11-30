CREATE TABLE collections (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE collection_products (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE collection_media (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE banners (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE site_settings (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE popup_settings (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE UNIQUE INDEX collection_slug ON collections(json_extract(data,'$.slug'));
--> statement-breakpoint
CREATE TABLE initialization (id TEXT PRIMARY KEY);
--> statement-breakpoint
CREATE TABLE admin_users (id TEXT PRIMARY KEY NOT NULL);
--> statement-breakpoint
CREATE TABLE analytics_events (id TEXT PRIMARY KEY, created TEXT NOT NULL, event TEXT NOT NULL, visitor TEXT NOT NULL, collection TEXT, source TEXT, campaign TEXT, device TEXT);
--> statement-breakpoint
CREATE INDEX event_time ON analytics_events(created);
