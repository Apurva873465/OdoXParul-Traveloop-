import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const stopsTable = pgTable("stops", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull(),
  cityId: integer("city_id").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  order: integer("order").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const stopActivitiesTable = pgTable("stop_activities", {
  id: serial("id").primaryKey(),
  stopId: integer("stop_id").notNull(),
  activityId: integer("activity_id").notNull(),
  scheduledDate: text("scheduled_date"),
  scheduledTime: text("scheduled_time"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStopSchema = createInsertSchema(stopsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStop = z.infer<typeof insertStopSchema>;
export type Stop = typeof stopsTable.$inferSelect;

export const insertStopActivitySchema = createInsertSchema(stopActivitiesTable).omit({ id: true, createdAt: true });
export type InsertStopActivity = z.infer<typeof insertStopActivitySchema>;
export type StopActivity = typeof stopActivitiesTable.$inferSelect;
