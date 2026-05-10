import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, budgetsTable, tripsTable } from "@workspace/db";
import {
  GetTripBudgetParams,
  UpdateTripBudgetParams,
  UpdateTripBudgetBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

function formatBudget(budget: any, trip: any) {
  const transport = budget.transportCost ? Number(budget.transportCost) : 0;
  const stay = budget.stayCost ? Number(budget.stayCost) : 0;
  const activity = budget.activityCost ? Number(budget.activityCost) : 0;
  const meal = budget.mealCost ? Number(budget.mealCost) : 0;
  const other = budget.otherCost ? Number(budget.otherCost) : 0;
  const estimatedTotal = transport + stay + activity + meal + other;

  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);
  const days = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const averageCostPerDay = estimatedTotal / days;

  const totalBudget = trip.totalBudget ? Number(trip.totalBudget) : null;
  const isOverBudget = totalBudget != null && estimatedTotal > totalBudget;

  return {
    tripId: budget.tripId,
    totalBudget,
    transportCost: transport || null,
    stayCost: stay || null,
    activityCost: activity || null,
    mealCost: meal || null,
    otherCost: other || null,
    estimatedTotal: estimatedTotal || null,
    averageCostPerDay: averageCostPerDay || null,
    isOverBudget,
  };
}

router.get("/trips/:tripId/budget", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = GetTripBudgetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trip] = await db.select().from(tripsTable).where(
    and(eq(tripsTable.id, params.data.tripId), eq(tripsTable.userId, userId))
  );
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  let [budget] = await db.select().from(budgetsTable).where(eq(budgetsTable.tripId, params.data.tripId));
  if (!budget) {
    [budget] = await db.insert(budgetsTable).values({ tripId: params.data.tripId }).returning();
  }

  res.json(formatBudget(budget, trip));
});

router.put("/trips/:tripId/budget", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = UpdateTripBudgetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTripBudgetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [trip] = await db.select().from(tripsTable).where(
    and(eq(tripsTable.id, params.data.tripId), eq(tripsTable.userId, userId))
  );
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const updateData: any = {};
  if (parsed.data.totalBudget !== undefined) {
    await db.update(tripsTable).set({ totalBudget: parsed.data.totalBudget?.toString() }).where(eq(tripsTable.id, params.data.tripId));
  }
  if (parsed.data.transportCost !== undefined) updateData.transportCost = parsed.data.transportCost?.toString();
  if (parsed.data.stayCost !== undefined) updateData.stayCost = parsed.data.stayCost?.toString();
  if (parsed.data.activityCost !== undefined) updateData.activityCost = parsed.data.activityCost?.toString();
  if (parsed.data.mealCost !== undefined) updateData.mealCost = parsed.data.mealCost?.toString();
  if (parsed.data.otherCost !== undefined) updateData.otherCost = parsed.data.otherCost?.toString();

  let budget;
  const [existing] = await db.select().from(budgetsTable).where(eq(budgetsTable.tripId, params.data.tripId));
  if (existing) {
    [budget] = await db.update(budgetsTable).set(updateData).where(eq(budgetsTable.tripId, params.data.tripId)).returning();
  } else {
    [budget] = await db.insert(budgetsTable).values({ tripId: params.data.tripId, ...updateData }).returning();
  }

  const [updatedTrip] = await db.select().from(tripsTable).where(eq(tripsTable.id, params.data.tripId));
  res.json(formatBudget(budget, updatedTrip));
});

export default router;
