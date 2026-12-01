ALTER TABLE "tasks" DROP CONSTRAINT "tasks_status_check";--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_title_not_empty";--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_user_id_fkey";
--> statement-breakpoint
DROP INDEX "idx_tasks_user_created";--> statement-breakpoint
DROP INDEX "idx_tasks_user_id";--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_tasks_user_created" ON "tasks" USING btree ("user_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_tasks_user_id" ON "tasks" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_status_check" CHECK ("tasks"."status" IN ('pending', 'in_progress', 'completed'));--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_title_not_empty" CHECK (LENGTH(TRIM("tasks"."title")) > 0);--> statement-breakpoint
DROP SEQUENCE "public"."pgmigrations_id_seq";