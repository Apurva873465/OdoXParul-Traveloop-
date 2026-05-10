import { Router, type IRouter } from "express";
import { eq, and, count } from "drizzle-orm";
import { db, tripsTable, stopsTable, budgetsTable } from "@workspace/db";
import {
  CreateTripBody,
  UpdateTripBody,
  GetTripParams,
  UpdateTripParams,
  DeleteTripParams,
  DuplicateTripParams,
  ListTripsQueryParams,
} from "@workspace/api-zod";
import { nanoid } from "nanoid";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

async function formatTrip(trip: any) {
  const rawId = Array.isArray(trip.id) ? trip.id[0] : trip.id;
  const stopCountResult = await db.select({ count: count() }).from(stopsTable).where(eq(stopsTable.tripId, rawId));
  return {
    ...trip,
    totalBudget: trip.totalBudget ? Number(trip.totalBudget) : null,
    stopCount: stopCountResult[0]?.count ?? 0,
  };
}

router.get("/trips", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = ListTripsQueryParams.safeParse(req.query);
  let query = db.select().from(tripsTable).where(eq(tripsTable.userId, userId));

  const trips = await query;
  const filtered = params.success && params.data.status
    ? trips.filter(t => t.status === params.data.status)
    : trips;

  const formatted = await Promise.all(filtered.map(formatTrip));
  res.json(formatted);
});

router.post("/trips", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = CreateTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [trip] = await db.insert(tripsTable).values({
    ...parsed.data,
    userId,
    totalBudget: parsed.data.totalBudget?.toString(),
  }).returning();

  res.status(201).json(await formatTrip(trip));
});

router.get("/trips/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = GetTripParams.safeParse(req.params);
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

router.patch("/trips/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = UpdateTripParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: any = { ...parsed.data };
  if (parsed.data.totalBudget !== undefined) {
    updateData.totalBudget = parsed.data.totalBudget?.toString() ?? null;
  }
  if (parsed.data.isPublic && !parsed.data.isPublic) {
    updateData.shareToken = null;
  }

  const [trip] = await db.update(tripsTable).set(updateData)
    .where(and(eq(tripsTable.id, params.data.tripId), eq(tripsTable.userId, userId)))
    .returning();

  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  res.json(await formatTrip(trip));
});

router.delete("/trips/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = DeleteTripParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trip] = await db.delete(tripsTable)
    .where(and(eq(tripsTable.id, params.data.tripId), eq(tripsTable.userId, userId)))
    .returning();

  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  res.json({ message: "Trip deleted" });
});

router.post("/trips/:tripId/duplicate", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = DuplicateTripParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [original] = await db.select().from(tripsTable).where(eq(tripsTable.id, params.data.tripId));
  if (!original) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const { id: _, shareToken: __, createdAt: ___, updatedAt: ____, ...rest } = original;
  const [newTrip] = await db.insert(tripsTable).values({
    ...rest,
    userId,
    name: `${original.name} (Copy)`,
    isPublic: false,
    shareToken: null,
  }).returning();

  res.status(201).json(await formatTrip(newTrip));
});

router.post("/trips/:tripId/share", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const raw = Array.isArray(req.params.tripId) ? req.params.tripId[0] : req.params.tripId;
  const tripId = parseInt(raw, 10);

  const token = nanoid(12);
  const [trip] = await db.update(tripsTable).set({ isPublic: true, shareToken: token })
    .where(and(eq(tripsTable.id, tripId), eq(tripsTable.userId, userId)))
    .returning();

  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  res.json({
    shareToken: token,
    shareUrl: `/public/${token}`,
  });
});

export default router;
