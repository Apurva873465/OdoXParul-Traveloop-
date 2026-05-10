import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, stopsTable, stopActivitiesTable, activitiesTable, citiesTable } from "@workspace/db";
import {
  ListStopsParams,
  CreateStopParams,
  CreateStopBody,
  UpdateStopParams,
  UpdateStopBody,
  DeleteStopParams,
  AddActivityToStopParams,
  AddActivityToStopBody,
  RemoveActivityFromStopParams,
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

async function formatStop(stop: any) {
  const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, stop.cityId));
  const stopActivities = await db.select().from(stopActivitiesTable).where(eq(stopActivitiesTable.stopId, stop.id));
  const activities = await Promise.all(stopActivities.map(async (sa) => {
    const [activity] = await db.select().from(activitiesTable).where(eq(activitiesTable.id, sa.activityId));
    return {
      id: sa.id,
      stopId: sa.stopId,
      activity: activity ? {
        ...activity,
        cost: activity.cost ? Number(activity.cost) : null,
        duration: activity.duration ? Number(activity.duration) : null,
      } : null,
      scheduledDate: sa.scheduledDate,
      scheduledTime: sa.scheduledTime,
    };
  }));

  return {
    ...stop,
    city: city ? { ...city, costIndex: city.costIndex ? Number(city.costIndex) : null } : null,
    activities,
  };
}

router.get("/trips/:tripId/stops", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = ListStopsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const stops = await db.select().from(stopsTable)
    .where(eq(stopsTable.tripId, params.data.tripId))
    .orderBy(stopsTable.order);

  const formatted = await Promise.all(stops.map(formatStop));
  res.json(formatted);
});

router.post("/trips/:tripId/stops", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = CreateStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateStopBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existingStops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, params.data.tripId));
  const order = parsed.data.order ?? existingStops.length;

  const [stop] = await db.insert(stopsTable).values({
    ...parsed.data,
    tripId: params.data.tripId,
    order,
  }).returning();

  res.status(201).json(await formatStop(stop));
});

router.patch("/stops/:stopId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = UpdateStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStopBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [stop] = await db.update(stopsTable).set(parsed.data)
    .where(eq(stopsTable.id, params.data.stopId))
    .returning();

  if (!stop) {
    res.status(404).json({ error: "Stop not found" });
    return;
  }

  res.json(await formatStop(stop));
});

router.delete("/stops/:stopId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = DeleteStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [stop] = await db.delete(stopsTable).where(eq(stopsTable.id, params.data.stopId)).returning();
  if (!stop) {
    res.status(404).json({ error: "Stop not found" });
    return;
  }

  res.json({ message: "Stop deleted" });
});

router.post("/stops/:stopId/activities", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = AddActivityToStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddActivityToStopBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [sa] = await db.insert(stopActivitiesTable).values({
    stopId: params.data.stopId,
    activityId: parsed.data.activityId,
    scheduledDate: parsed.data.scheduledDate ?? null,
    scheduledTime: parsed.data.scheduledTime ?? null,
  }).returning();

  const [activity] = await db.select().from(activitiesTable).where(eq(activitiesTable.id, sa.activityId));

  res.status(201).json({
    id: sa.id,
    stopId: sa.stopId,
    activity: activity ? {
      ...activity,
      cost: activity.cost ? Number(activity.cost) : null,
      duration: activity.duration ? Number(activity.duration) : null,
    } : null,
    scheduledDate: sa.scheduledDate,
    scheduledTime: sa.scheduledTime,
  });
});

router.delete("/stop-activities/:stopActivityId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = RemoveActivityFromStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [sa] = await db.delete(stopActivitiesTable).where(eq(stopActivitiesTable.id, params.data.stopActivityId)).returning();
  if (!sa) {
    res.status(404).json({ error: "Stop activity not found" });
    return;
  }

  res.json({ message: "Activity removed from stop" });
});

export default router;
