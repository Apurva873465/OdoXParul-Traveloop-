import { Router, type IRouter } from "express";
import { eq, ilike, or } from "drizzle-orm";
import { db, citiesTable, activitiesTable } from "@workspace/db";
import { GetCityParams, GetCityActivitiesParams, ListCitiesQueryParams, ListActivitiesQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

function formatCity(city: any) {
  return { ...city, costIndex: city.costIndex ? Number(city.costIndex) : null };
}

function formatActivity(activity: any) {
  return {
    ...activity,
    cost: activity.cost ? Number(activity.cost) : null,
    duration: activity.duration ? Number(activity.duration) : null,
  };
}

router.get("/cities", async (req, res): Promise<void> => {
  const params = ListCitiesQueryParams.safeParse(req.query);

  let cities = await db.select().from(citiesTable);

  if (params.success) {
    if (params.data.q) {
      const q = params.data.q.toLowerCase();
      cities = cities.filter(c => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q));
    }
    if (params.data.country) {
      cities = cities.filter(c => c.country.toLowerCase() === params.data.country!.toLowerCase());
    }
    if (params.data.region) {
      cities = cities.filter(c => c.region?.toLowerCase() === params.data.region!.toLowerCase());
    }
  }

  res.json(cities.map(formatCity));
});

router.get("/cities/:cityId", async (req, res): Promise<void> => {
  const params = GetCityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, params.data.cityId));
  if (!city) {
    res.status(404).json({ error: "City not found" });
    return;
  }

  res.json(formatCity(city));
});

router.get("/cities/:cityId/activities", async (req, res): Promise<void> => {
  const params = GetCityActivitiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const activities = await db.select().from(activitiesTable).where(eq(activitiesTable.cityId, params.data.cityId));
  res.json(activities.map(formatActivity));
});

router.get("/activities", async (req, res): Promise<void> => {
  const params = ListActivitiesQueryParams.safeParse(req.query);

  let activities = await db.select().from(activitiesTable);

  if (params.success) {
    if (params.data.q) {
      const q = params.data.q.toLowerCase();
      activities = activities.filter(a => a.name.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q));
    }
    if (params.data.cityId) {
      activities = activities.filter(a => a.cityId === params.data.cityId);
    }
    if (params.data.type) {
      activities = activities.filter(a => a.type === params.data.type);
    }
    if (params.data.maxCost) {
      activities = activities.filter(a => a.cost == null || Number(a.cost) <= params.data.maxCost!);
    }
  }

  const cityIds = [...new Set(activities.map(a => a.cityId))];
  const cities = await Promise.all(cityIds.map(async id => {
    const [c] = await db.select().from(citiesTable).where(eq(citiesTable.id, id));
    return c;
  }));
  const cityMap = Object.fromEntries(cities.filter(Boolean).map(c => [c!.id, c!.name]));

  res.json(activities.map(a => ({ ...formatActivity(a), cityName: cityMap[a.cityId] ?? null })));
});

export default router;
