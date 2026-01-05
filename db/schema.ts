import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const registers = sqliteTable("registers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  created_at: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export const registers_log = sqliteTable("registers_log", {
  register_id: integer("register_id")
    .notNull()
    .references(() => registers.id),
  amount_ml: integer("amount_ml").notNull(),
  unit: text("unit").notNull().default("ml"),
});

export const settings = sqliteTable("settings", {
  goal: integer("goal").notNull().default(2500),
  unit_selected: text("unit_selected").notNull().default("ml"),
  enable_reminder: integer({ mode: "boolean" }).notNull().default(false),
  frequency: text({
    enum: [
      "fifteen_minutes",
      "half_hour",
      "one_hour",
      "two_hour",
      "three_hour",
    ],
  }).default("fifteen_minutes"),
  wake_up_time: text("wake_up_time").default(sql`(current_timestamp)`),
  bed_time: text("bed_time").default(sql`(current_timestamp)`),
});

export const Register = typeof registers.$inferSelect;
export const RegisterLog = typeof registers_log.$inferSelect;
export const Settings = typeof settings.$inferSelect;
