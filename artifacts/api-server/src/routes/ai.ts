import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tripsTable, stopsTable, citiesTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GenerateTripBody,
  AiChatBody,
  GetAiRecommendationsParams,
  OptimizeRouteParams,
  GetAiPackingSuggestionsParams,
  GetAiTripSummaryParams,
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

router.post("/ai/generate-trip", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = GenerateTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { destination, durationDays, budget, interests, travelStyle, groupType, currency } = parsed.data;
  const curr = currency ?? "USD";

  const prompt = `You are a travel planning expert. Generate a complete travel itinerary for:
- Destination: ${destination}
- Duration: ${durationDays} days
- Budget: ${curr} ${budget}
- Interests: ${interests?.join(", ") || "general sightseeing"}
- Travel style: ${travelStyle || "balanced"}
- Group type: ${groupType || "solo"}

Respond with ONLY valid JSON matching this exact structure:
{
  "name": "trip name",
  "summary": "one sentence summary",
  "cities": ["City1", "City2"],
  "itinerary": [
    { "day": 1, "city": "City1", "activities": ["Activity 1", "Activity 2"], "estimatedCost": 50, "notes": "optional note" }
  ],
  "estimatedBudget": 1000,
  "packingSuggestions": ["Item 1", "Item 2"],
  "optimizedRoute": ["City1", "City2"]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const result = JSON.parse(content);
  res.json(result);
});

router.post("/ai/chat", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = AiChatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message, tripId, conversationHistory } = parsed.data;

  let tripContext = "";
  if (tripId) {
    const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, tripId));
    if (trip) {
      const stops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, tripId));
      tripContext = `Current trip: "${trip.name}" from ${trip.startDate} to ${trip.endDate}. ${stops.length} stops planned.`;
    }
  }

  const systemMessage = `You are Traveloop AI, a helpful travel planning assistant. You help users plan trips, discover destinations, optimize itineraries, and stay within budget. Be concise, friendly, and actionable.${tripContext ? `\n\nContext: ${tripContext}` : ""}`;

  const messages: any[] = [
    { role: "system", content: systemMessage },
    ...(conversationHistory || []).map((m: any) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    messages,
  });

  const reply = response.choices[0]?.message?.content ?? "I'm sorry, I couldn't generate a response.";

  res.json({
    message: reply,
    suggestions: [],
  });
});

router.get("/ai/recommendations/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = GetAiRecommendationsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, params.data.tripId));
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const stops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, params.data.tripId));
  const cityNames = await Promise.all(stops.map(async s => {
    const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, s.cityId));
    return city?.name ?? "Unknown";
  }));

  const prompt = `For a trip to ${cityNames.join(", ")}, suggest:
1. 3-5 nearby cities that travelers often also visit
2. 3-5 popular activities

Respond with ONLY valid JSON:
{
  "cities": ["City1", "City2"],
  "activities": ["Activity 1", "Activity 2"],
  "reasoning": "brief explanation"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 512,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  res.json(result);
});

router.post("/ai/optimize-route/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = OptimizeRouteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const stops = await db.select().from(stopsTable)
    .where(eq(stopsTable.tripId, params.data.tripId))
    .orderBy(stopsTable.order);

  const cityNames = await Promise.all(stops.map(async s => {
    const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, s.cityId));
    return city?.name ?? "Unknown";
  }));

  const prompt = `Optimize this travel route to minimize travel time and cost: ${cityNames.join(" → ")}

Respond with ONLY valid JSON:
{
  "suggestedOrder": ["City1", "City2"],
  "currentOrder": ${JSON.stringify(cityNames)},
  "reasoning": "why this order is better",
  "estimatedSavings": "e.g. 2 hours and $50"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 512,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  res.json(result);
});

router.get("/ai/packing-suggestions/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = GetAiPackingSuggestionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, params.data.tripId));
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const stops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, params.data.tripId));
  const cityNames = await Promise.all(stops.map(async s => {
    const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, s.cityId));
    return city?.name ?? "Unknown";
  }));

  const days = Math.ceil((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24));

  const prompt = `Generate a packing list for a ${days}-day trip to ${cityNames.join(", ")}.

Respond with ONLY valid JSON:
{
  "items": [
    { "name": "item name", "category": "clothing|documents|electronics|toiletries|health|other" }
  ],
  "reasoning": "brief note about weather/activities considered"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  res.json(result);
});

router.get("/ai/trip-summary/:tripId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = GetAiTripSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, params.data.tripId));
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const stops = await db.select().from(stopsTable).where(eq(stopsTable.tripId, params.data.tripId));
  const cityNames = await Promise.all(stops.map(async s => {
    const [city] = await db.select().from(citiesTable).where(eq(citiesTable.id, s.cityId));
    return city?.name ?? "Unknown";
  }));

  const prompt = `Write a 2-3 sentence summary for this trip: "${trip.name}" visiting ${cityNames.join(", ")} from ${trip.startDate} to ${trip.endDate}. Also list 3-5 highlights.

Respond with ONLY valid JSON:
{
  "summary": "2-3 sentences",
  "highlights": ["highlight 1", "highlight 2"]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 512,
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  res.json(result);
});

export default router;
