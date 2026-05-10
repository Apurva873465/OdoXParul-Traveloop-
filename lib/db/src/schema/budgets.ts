import { pgTable, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const budgetsTable = pgTable("budgets", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().unique(),
  transportCost: numeric("transport_cost", { precision: 10, scale: 2 }),
  stayCost: numeric("stay_cost", { precision: 10, scale: 2 }),
  activityCost: numeric("activity_cost", { precision: 10, scale: 2 }),
  mealCost: numeric("meal_cost", { precision: 10, scale: 2 }),
  otherCost: numeric("other_cost", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBudgetSchema = createInsertSchema(budgetsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgetsTable.$inferSelect;
