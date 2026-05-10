import { Router, type IRouter } from "express";
import { count } from "drizzle-orm";
import { db, usersTable, tripsTable, citiesTable, stopsTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

router.get("/admin/stats", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [tripCount] = await db.select({ count: count() }).from(tripsTable);
  const [cityCount] = await db.select({ count: count() }).from(citiesTable);

  const topCitiesRaw = await db.select().from(citiesTable).orderBy(citiesTable.popularity).limit(5);
  const popularCities = topCitiesRaw.map(c => ({
    id: c.id,
    name: c.name,
    country: c.country,
    image: c.image,
    tripCount: c.popularity ?? 0,
  }));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const allTrips = await db.select().from(tripsTable);
  const tripsThisMonth = allTrips.filter(t => new Date(t.createdAt) >= monthStart).length;

  const allUsers = await db.select().from(usersTable);
  const recentSignups = allUsers.filter(u => new Date(u.createdAt) >= monthStart).length;

  res.json({
    totalUsers: userCount.count,
    totalTrips: tripCount.count,
    totalCities: cityCount.count,
    tripsThisMonth,
    popularCities,
    recentSignups,
  });
});

router.get("/admin/users", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const users = await db.select().from(usersTable);
  res.json(users.map(({ passwordHash: _, ...u }) => u));
});

router.get("/admin/popular-cities", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const cities = await db.select().from(citiesTable).orderBy(citiesTable.popularity).limit(10);
  res.json(cities.map(c => ({
    id: c.id,
    name: c.name,
    country: c.country,
    image: c.image,
    tripCount: c.popularity ?? 0,
  })));
});

export default router;
