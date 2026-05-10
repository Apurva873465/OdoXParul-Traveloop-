import bcrypt from "bcryptjs";
import { db, pool, usersTable, citiesTable, activitiesTable } from "@workspace/db";

const cities = [
  { name: "Paris", country: "France", region: "Europe", costIndex: "85.00", popularity: 95, description: "The City of Light, known for the Eiffel Tower, world-class cuisine, and art." },
  { name: "Tokyo", country: "Japan", region: "Asia", costIndex: "75.00", popularity: 92, description: "A dazzling metropolis blending ultramodern technology with ancient tradition." },
  { name: "New York", country: "USA", region: "North America", costIndex: "95.00", popularity: 90, description: "The city that never sleeps — iconic skyline, Broadway, and endless energy." },
  { name: "Rome", country: "Italy", region: "Europe", costIndex: "70.00", popularity: 88, description: "The Eternal City, home to the Colosseum, Vatican, and timeless cuisine." },
  { name: "Barcelona", country: "Spain", region: "Europe", costIndex: "65.00", popularity: 85, description: "Gaudí's masterpieces, vibrant nightlife, and stunning Mediterranean beaches." },
  { name: "Bangkok", country: "Thailand", region: "Asia", costIndex: "35.00", popularity: 83, description: "A sensory overload of temples, street food, and non-stop excitement." },
  { name: "Amsterdam", country: "Netherlands", region: "Europe", costIndex: "80.00", popularity: 80, description: "A charming canal city with world-class museums and a laid-back vibe." },
  { name: "Dubai", country: "UAE", region: "Middle East", costIndex: "90.00", popularity: 82, description: "Futuristic skylines, luxury shopping, and desert adventures all in one." },
  { name: "Sydney", country: "Australia", region: "Oceania", costIndex: "85.00", popularity: 78, description: "Iconic Opera House, stunning harbour, and beautiful beaches." },
  { name: "Istanbul", country: "Turkey", region: "Europe/Asia", costIndex: "45.00", popularity: 77, description: "Where East meets West — minarets, bazaars, and the Bosphorus." },
  { name: "Lisbon", country: "Portugal", region: "Europe", costIndex: "55.00", popularity: 75, description: "Hilly coastal city with trams, fado music, and pastel de nata." },
  { name: "Cape Town", country: "South Africa", region: "Africa", costIndex: "40.00", popularity: 72, description: "Table Mountain, vineyards, and one of the world's most scenic coastlines." },
  { name: "Mexico City", country: "Mexico", region: "North America", costIndex: "38.00", popularity: 70, description: "A vast capital rich in Aztec history, street tacos, and vivid culture." },
  { name: "Prague", country: "Czech Republic", region: "Europe", costIndex: "48.00", popularity: 74, description: "A fairytale city of cobblestones, Gothic spires, and great beer." },
  { name: "Singapore", country: "Singapore", region: "Asia", costIndex: "88.00", popularity: 76, description: "A futuristic city-state with Gardens by the Bay and incredible food courts." },
];

const activitiesByCityName: Record<string, Array<{ name: string; type: string; cost: string; duration: string; description: string }>> = {
  "Paris": [
    { name: "Eiffel Tower Visit", type: "sightseeing", cost: "26.00", duration: "2.5", description: "Ascend the iconic iron lattice tower for panoramic city views." },
    { name: "Louvre Museum", type: "culture", cost: "17.00", duration: "4.0", description: "Home to the Mona Lisa and thousands of priceless works of art." },
    { name: "Seine River Cruise", type: "leisure", cost: "15.00", duration: "1.5", description: "Float past Notre-Dame and the Eiffel Tower on a scenic boat tour." },
  ],
  "Tokyo": [
    { name: "Shibuya Crossing", type: "sightseeing", cost: "0.00", duration: "1.0", description: "Experience the world's busiest pedestrian scramble crossing." },
    { name: "Tsukiji Outer Market", type: "food", cost: "20.00", duration: "2.0", description: "Sample fresh sushi and Japanese street food at this legendary market." },
    { name: "Senso-ji Temple", type: "culture", cost: "0.00", duration: "1.5", description: "Tokyo's oldest and most iconic Buddhist temple in Asakusa." },
  ],
  "New York": [
    { name: "Central Park Walk", type: "leisure", cost: "0.00", duration: "2.0", description: "Stroll through 843 acres of green space in the heart of Manhattan." },
    { name: "Statue of Liberty", type: "sightseeing", cost: "24.00", duration: "4.0", description: "Visit America's most iconic landmark on Liberty Island." },
    { name: "Broadway Show", type: "entertainment", cost: "120.00", duration: "2.5", description: "Catch a world-class musical or play in the Theater District." },
  ],
  "Rome": [
    { name: "Colosseum Tour", type: "culture", cost: "18.00", duration: "3.0", description: "Explore the ancient amphitheatre where gladiators once battled." },
    { name: "Vatican Museums", type: "culture", cost: "20.00", duration: "4.0", description: "See the Sistine Chapel and centuries of papal art collections." },
    { name: "Trastevere Food Tour", type: "food", cost: "45.00", duration: "3.0", description: "Sample Roman cuisine through the charming cobblestone neighbourhood." },
  ],
  "Barcelona": [
    { name: "Sagrada Família", type: "culture", cost: "26.00", duration: "2.0", description: "Gaudí's extraordinary unfinished basilica, a UNESCO World Heritage Site." },
    { name: "Park Güell", type: "sightseeing", cost: "10.00", duration: "1.5", description: "Colourful mosaic terraces and gardens with sweeping city views." },
    { name: "La Boqueria Market", type: "food", cost: "15.00", duration: "1.5", description: "A vibrant covered market packed with fresh produce and tapas." },
  ],
  "Bangkok": [
    { name: "Grand Palace", type: "culture", cost: "15.00", duration: "3.0", description: "The glittering royal complex at the heart of Thai culture and history." },
    { name: "Street Food Night Tour", type: "food", cost: "30.00", duration: "3.0", description: "Taste pad thai, mango sticky rice, and more on a guided evening walk." },
    { name: "Chao Phraya River Boat", type: "leisure", cost: "5.00", duration: "1.5", description: "Cruise past temples and markets on Bangkok's main waterway." },
  ],
  "Amsterdam": [
    { name: "Anne Frank House", type: "culture", cost: "16.00", duration: "2.0", description: "The hiding place of Anne Frank, now a deeply moving museum." },
    { name: "Canal Bike Tour", type: "leisure", cost: "25.00", duration: "2.5", description: "Pedal through Amsterdam's UNESCO-listed canal network." },
    { name: "Rijksmuseum", type: "culture", cost: "22.50", duration: "3.0", description: "Dutch masterpieces including Rembrandt and Vermeer." },
  ],
  "Dubai": [
    { name: "Burj Khalifa Observation Deck", type: "sightseeing", cost: "35.00", duration: "2.0", description: "Views from the world's tallest building, 555 m above the city." },
    { name: "Desert Safari", type: "adventure", cost: "60.00", duration: "6.0", description: "Dune bashing, camel rides, and a traditional Bedouin camp dinner." },
    { name: "Dubai Mall & Fountain Show", type: "entertainment", cost: "0.00", duration: "2.0", description: "Shop the world's largest mall and watch the spectacular fountain display." },
  ],
  "Sydney": [
    { name: "Sydney Opera House Tour", type: "culture", cost: "42.00", duration: "1.5", description: "Go behind the scenes of the world's most famous performing arts venue." },
    { name: "Bondi Beach", type: "leisure", cost: "0.00", duration: "3.0", description: "Surf, swim, or sunbathe at Australia's most iconic beach." },
    { name: "Harbour Bridge Climb", type: "adventure", cost: "174.00", duration: "3.5", description: "Climb to the summit of the iconic steel arch bridge for epic harbour views." },
  ],
  "Istanbul": [
    { name: "Hagia Sophia", type: "culture", cost: "0.00", duration: "2.0", description: "A 1,500-year-old architectural marvel, now a working mosque." },
    { name: "Grand Bazaar", type: "shopping", cost: "0.00", duration: "2.0", description: "One of the world's oldest and largest covered markets with 4,000+ shops." },
    { name: "Bosphorus Cruise", type: "leisure", cost: "12.00", duration: "2.0", description: "Sail between Europe and Asia along Istanbul's legendary strait." },
  ],
  "Lisbon": [
    { name: "Belém Tower", type: "sightseeing", cost: "6.00", duration: "1.5", description: "A 16th-century UNESCO fortress at the mouth of the Tagus River." },
    { name: "Tram 28 Ride", type: "leisure", cost: "3.00", duration: "1.0", description: "Rattle through Lisbon's hilly neighbourhoods on a vintage yellow tram." },
    { name: "Fado Show & Dinner", type: "culture", cost: "35.00", duration: "2.5", description: "Experience Portugal's soulful national music in an authentic Alfama tavern." },
  ],
  "Cape Town": [
    { name: "Table Mountain Cable Car", type: "sightseeing", cost: "28.00", duration: "3.0", description: "Ride to the top of Cape Town's iconic flat-topped mountain." },
    { name: "Cape of Good Hope", type: "adventure", cost: "15.00", duration: "5.0", description: "Stand at the southwestern tip of Africa with dramatic ocean cliffs." },
    { name: "Robben Island", type: "culture", cost: "20.00", duration: "4.0", description: "Tour the island prison where Nelson Mandela was held for 18 years." },
  ],
  "Mexico City": [
    { name: "Teotihuacán Pyramids", type: "culture", cost: "5.00", duration: "5.0", description: "Climb the Pyramid of the Sun at one of the Americas' great ancient cities." },
    { name: "Frida Kahlo Museum", type: "culture", cost: "13.00", duration: "2.0", description: "The Blue House where Frida Kahlo lived, now a vibrant art museum." },
    { name: "Mercado de la Merced Food Tour", type: "food", cost: "20.00", duration: "2.5", description: "Sample tlayudas, tamales, and aguas frescas at CDMX's largest market." },
  ],
  "Prague": [
    { name: "Prague Castle", type: "culture", cost: "14.00", duration: "3.0", description: "The world's largest ancient castle complex, dominating the city skyline." },
    { name: "Old Town Square & Astronomical Clock", type: "sightseeing", cost: "0.00", duration: "1.5", description: "Watch the medieval clock chime and explore Gothic church towers." },
    { name: "Czech Beer Tasting", type: "food", cost: "18.00", duration: "2.0", description: "Sample Pilsner Urquell and local craft beers in a traditional pub." },
  ],
  "Singapore": [
    { name: "Gardens by the Bay", type: "sightseeing", cost: "14.00", duration: "3.0", description: "Walk among the futuristic Supertrees in this stunning garden complex." },
    { name: "Hawker Centre Food Crawl", type: "food", cost: "12.00", duration: "2.0", description: "Try chicken rice, laksa, and char kway teow at a local food court." },
    { name: "Marina Bay Sands SkyPark", type: "leisure", cost: "26.00", duration: "1.5", description: "Swim in the world's highest infinity pool atop the iconic hotel." },
  ],
};

async function seed() {
  console.log("Seeding database...");

  // Seed demo user
  const passwordHash = await bcrypt.hash("demo123", 10);
  await db.insert(usersTable)
    .values({ email: "demo@traveloop.com", passwordHash, name: "Demo User", isAdmin: true })
    .onConflictDoNothing();
  console.log("Created demo user: demo@traveloop.com / demo123");

  // Seed cities
  const insertedCities = await db.insert(citiesTable)
    .values(cities)
    .onConflictDoNothing()
    .returning();
  console.log(`Seeded ${insertedCities.length} cities`);

  // Fetch all cities to get their IDs (handles already-seeded case)
  const allCities = await db.select().from(citiesTable);
  const cityIdByName = Object.fromEntries(allCities.map(c => [c.name, c.id]));

  // Seed activities
  const activityRows = Object.entries(activitiesByCityName).flatMap(([cityName, acts]) => {
    const cityId = cityIdByName[cityName];
    if (!cityId) return [];
    return acts.map(a => ({ ...a, cityId }));
  });

  const insertedActivities = await db.insert(activitiesTable)
    .values(activityRows)
    .onConflictDoNothing()
    .returning();
  console.log(`Seeded ${insertedActivities.length} activities`);

  console.log("Done.");
  await pool.end();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
