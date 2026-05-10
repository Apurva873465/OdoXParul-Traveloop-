import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, tripsTable, stopsTable, citiesTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

router.get("/dashboard/stats", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const allTrips = await db.select().from(tripsTable).where(eq(tripsTable.userId, userId));
  const upcoming = allTrips.filter(t => t.status === "upcoming");
  const completed = allTrips.filter(t => t.status === "completed");

  const allStops = await Promise.all(allTrips.map(t =>
    db.select().from(stopsTable).where(eq(stopsTable.tripId, t.id))
  ));
  const uniqueCityIds = new Set(allStops.flat().map(s => s.cityId));

  const totalBudgetAllocated = allTrips.reduce((sum, t) => sum + (t.totalBudget ? Number(t.totalBudget) : 0), 0);

  const recentTrips = allTrips.slice(0, 5).map(t => ({
    ...t,
    totalBudget: t.totalBudget ? Number(t.totalBudget) : null,
    stopCount: 0,
  }));

  res.json({
    totalTrips: allTrips.length,
    upcomingTrips: upcoming.length,
    completedTrips: completed.length,
    totalDestinations: uniqueCityIds.size,
    totalBudgetAllocated,
    recentTrips,
  });
});

router.get("/dashboard/recommended-cities", async (req, res): Promise<void> => {
  const cities = await db.select().from(citiesTable)
    .orderBy(citiesTable.popularity)
    .limit(8);

  res.json(cities.map(c => ({ ...c, costIndex: c.costIndex ? Number(c.costIndex) : null })));
});

export default router;
