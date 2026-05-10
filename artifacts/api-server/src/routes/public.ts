import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tripsTable, stopsTable, budgetsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/public/trips/:shareToken", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.shareToken) ? req.params.shareToken[0] : req.params.shareToken;
  const shareToken = raw;

  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.shareToken, shareToken));
  if (!trip || !trip.isPublic) {
    res.status(404).json({ error: "Trip not found or not public" });
    return;
  }

  const stops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, trip.id));
  const [budget] = await db.select().from(budgetsTable).where(eq(budgetsTable.tripId, trip.id));

  res.json({
    ...trip,
    totalBudget: trip.totalBudget ? Number(trip.totalBudget) : null,
    stopCount: stops.length,
    stops: stops.map(s => ({ ...s })),
    budget: budget ? {
      tripId: budget.tripId,
      transportCost: budget.transportCost ? Number(budget.transportCost) : null,
      stayCost: budget.stayCost ? Number(budget.stayCost) : null,
      activityCost: budget.activityCost ? Number(budget.activityCost) : null,
      mealCost: budget.mealCost ? Number(budget.mealCost) : null,
      otherCost: budget.otherCost ? Number(budget.otherCost) : null,
      estimatedTotal: null,
      averageCostPerDay: null,
      isOverBudget: false,
    } : null,
  });
});

export default router;
