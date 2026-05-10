import bcrypt from "bcryptjs";
import { db, pool, usersTable, citiesTable, activitiesTable } from "@workspace/db";

const cities = [
  {
    name: "Mumbai",
    country: "India",
    region: "Maharashtra",
    costIndex: "62.00",
    popularity: 95,
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80",
    description: "India's financial capital — a city of Bollywood dreams, colonial architecture, and vibrant street food.",
  },
  {
    name: "Delhi",
    country: "India",
    region: "Delhi",
    costIndex: "45.00",
    popularity: 92,
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80",
    description: "The capital city blending Mughal grandeur with a modern pulse; home to Red Fort and Qutub Minar.",
  },
  {
    name: "Jaipur",
    country: "India",
    region: "Rajasthan",
    costIndex: "35.00",
    popularity: 88,
    image: "https://images.unsplash.com/photo-1477587458883-47145ed6979e?w=800&q=80",
    description: "The Pink City, famous for its majestic forts, vibrant bazaars, and royal palaces.",
  },
  {
    name: "Goa",
    country: "India",
    region: "Goa",
    costIndex: "50.00",
    popularity: 90,
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80",
    description: "India's beach paradise — sun-soaked shores, Portuguese heritage, spicy seafood, and nightlife.",
  },
  {
    name: "Varanasi",
    country: "India",
    region: "Uttar Pradesh",
    costIndex: "28.00",
    popularity: 82,
    image: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=800&q=80",
    description: "One of the world's oldest living cities — sacred ghats, temple bells, and the holy Ganges.",
  },
  {
    name: "Kochi",
    country: "India",
    region: "Kerala",
    costIndex: "38.00",
    popularity: 78,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80",
    description: "A port city weaving together Chinese fishing nets, Dutch palaces, and spice-laden backwaters.",
  },
  {
    name: "Agra",
    country: "India",
    region: "Uttar Pradesh",
    costIndex: "30.00",
    popularity: 91,
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&q=80",
    description: "Home of the Taj Mahal — a UNESCO marvel and one of the greatest monuments of love ever built.",
  },
  {
    name: "Darjeeling",
    country: "India",
    region: "West Bengal",
    costIndex: "32.00",
    popularity: 75,
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80",
    description: "Queen of Hill Stations — misty tea gardens, Himalayan views, and the iconic toy train.",
  },
  {
    name: "Udaipur",
    country: "India",
    region: "Rajasthan",
    costIndex: "40.00",
    popularity: 83,
    image: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=800&q=80",
    description: "The City of Lakes — romantic palaces, shimmering lakes, and a fairy-tale old town.",
  },
  {
    name: "Chennai",
    country: "India",
    region: "Tamil Nadu",
    costIndex: "42.00",
    popularity: 72,
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&q=80",
    description: "Gateway to South India — Dravidian temples, Marina Beach, classical music, and filter coffee.",
  },
  {
    name: "Kolkata",
    country: "India",
    region: "West Bengal",
    costIndex: "33.00",
    popularity: 74,
    image: "https://images.unsplash.com/photo-1558431382-27e303142255?w=800&q=80",
    description: "The cultural capital of India — Victoria Memorial, trams, Durga Puja, and literary legacy.",
  },
  {
    name: "Rishikesh",
    country: "India",
    region: "Uttarakhand",
    costIndex: "25.00",
    popularity: 80,
    image: "https://images.unsplash.com/photo-1591018533408-f8a23f6caef7?w=800&q=80",
    description: "Yoga capital of the world — Ganga aarti, bungee jumping, and Himalayan serenity.",
  },
  {
    name: "Amritsar",
    country: "India",
    region: "Punjab",
    costIndex: "28.00",
    popularity: 85,
    image: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=800&q=80",
    description: "The spiritual heart of Sikhism, home to the breathtaking Golden Temple and robust Punjabi cuisine.",
  },
  {
    name: "Mysuru",
    country: "India",
    region: "Karnataka",
    costIndex: "30.00",
    popularity: 76,
    image: "https://images.unsplash.com/photo-1580977251946-4e38b85a0c9f?w=800&q=80",
    description: "City of Palaces — the majestic Mysore Palace, Dasara festival, and fragrant sandalwood markets.",
  },
  {
    name: "Leh",
    country: "India",
    region: "Ladakh",
    costIndex: "38.00",
    popularity: 77,
    image: "https://images.unsplash.com/photo-1590077428593-a55bb07c4665?w=800&q=80",
    description: "A high-altitude desert wonderland of monasteries, frozen lakes, and dramatic mountain passes.",
  },
];

const activitiesByCityName: Record<string, Array<{ name: string; type: string; cost: string; duration: string; description: string }>> = {
  "Mumbai": [
    { name: "Gateway of India", type: "sightseeing", cost: "0.00", duration: "1.5", description: "Iconic colonial arch overlooking the Arabian Sea, the symbol of Mumbai." },
    { name: "Dharavi Slum Walk", type: "culture", cost: "600.00", duration: "3.0", description: "Eye-opening guided tour through one of Asia's largest informal settlements." },
    { name: "Marine Drive Sunset Walk", type: "leisure", cost: "0.00", duration: "2.0", description: "Stroll the Queen's Necklace promenade as the city lights up at dusk." },
  ],
  "Delhi": [
    { name: "Red Fort", type: "culture", cost: "35.00", duration: "2.5", description: "Magnificent Mughal fortress that served as the main residence of the Mughal emperors." },
    { name: "Qutub Minar", type: "sightseeing", cost: "40.00", duration: "1.5", description: "A UNESCO World Heritage Site — India's tallest brick minaret at 73 metres." },
    { name: "Chandni Chowk Street Food Tour", type: "food", cost: "500.00", duration: "3.0", description: "Sample chaat, parathas, and jalebis through Old Delhi's legendary food alley." },
  ],
  "Jaipur": [
    { name: "Amber Fort", type: "culture", cost: "500.00", duration: "3.0", description: "A magnificent hilltop fort with intricate mirror work, courtyards, and elephant rides." },
    { name: "Hawa Mahal", type: "sightseeing", cost: "50.00", duration: "1.0", description: "The Palace of Winds — a honeycomb facade with 953 small windows for royal ladies to observe the street." },
    { name: "Johri Bazaar Shopping", type: "shopping", cost: "0.00", duration: "2.0", description: "Browse traditional Rajasthani gems, lac bangles, and textiles in the old bazaar." },
  ],
  "Goa": [
    { name: "Baga Beach", type: "leisure", cost: "0.00", duration: "4.0", description: "Goa's most popular beach with water sports, shacks, and a laid-back vibe." },
    { name: "Old Goa Churches", type: "culture", cost: "0.00", duration: "2.5", description: "Visit the Basilica of Bom Jesus and Se Cathedral — UNESCO World Heritage Sites." },
    { name: "Spice Plantation Tour", type: "nature", cost: "600.00", duration: "3.0", description: "Walk through lush spice gardens and enjoy a traditional Goan lunch in the jungle." },
  ],
  "Varanasi": [
    { name: "Dashashwamedh Ghat Aarti", type: "culture", cost: "0.00", duration: "2.0", description: "The nightly fire ritual on the Ganges — a mesmerising spectacle of lamps, chanting, and incense." },
    { name: "Sunrise Boat Ride on Ganges", type: "leisure", cost: "350.00", duration: "2.0", description: "Row past ancient ghats at dawn as devotees bathe and priests perform rituals." },
    { name: "Sarnath Buddhist Circuit", type: "culture", cost: "40.00", duration: "3.0", description: "Explore where Buddha gave his first sermon, with a museum and ancient ruins." },
  ],
  "Kochi": [
    { name: "Chinese Fishing Nets", type: "sightseeing", cost: "0.00", duration: "1.5", description: "Watch the iconic cantilever fishing nets at Fort Kochi — a 600-year-old Chinese introduction." },
    { name: "Kerala Backwater Cruise", type: "leisure", cost: "800.00", duration: "4.0", description: "Glide through palm-fringed canals in a traditional kettuvallam houseboat." },
    { name: "Kathakali Performance", type: "culture", cost: "350.00", duration: "2.0", description: "Witness Kerala's classical dance-drama with elaborate costumes and storytelling." },
  ],
  "Agra": [
    { name: "Taj Mahal at Sunrise", type: "sightseeing", cost: "1100.00", duration: "3.0", description: "Watch the ivory marble mausoleum glow gold at dawn — a UNESCO World Heritage Site." },
    { name: "Agra Fort", type: "culture", cost: "550.00", duration: "2.5", description: "Massive Mughal fortification with palaces, halls, and a view of the Taj Mahal." },
    { name: "Mehtab Bagh Sunset View", type: "leisure", cost: "25.00", duration: "1.5", description: "Mughal garden across the Yamuna offering the most photogenic view of the Taj." },
  ],
  "Darjeeling": [
    { name: "Tiger Hill Sunrise", type: "nature", cost: "100.00", duration: "3.0", description: "Watch the first rays of sun illuminate Kanchenjunga from the highest point near Darjeeling." },
    { name: "Darjeeling Himalayan Railway", type: "leisure", cost: "1430.00", duration: "4.0", description: "Ride the UNESCO-listed narrow-gauge toy train through lush tea estates and misty valleys." },
    { name: "Tea Estate Tour", type: "culture", cost: "400.00", duration: "2.5", description: "Walk through Happy Valley Tea Estate and learn how first-flush Darjeeling tea is made." },
  ],
  "Udaipur": [
    { name: "City Palace", type: "culture", cost: "300.00", duration: "3.0", description: "Rajasthan's largest palace complex overlooking Lake Pichola with stunning lake views." },
    { name: "Lake Pichola Boat Ride", type: "leisure", cost: "400.00", duration: "1.5", description: "Cruise across Udaipur's most romantic lake to the floating Lake Palace hotel." },
    { name: "Jagdish Temple", type: "culture", cost: "0.00", duration: "1.0", description: "A 17th-century Indo-Aryan temple dedicated to Lord Vishnu, with intricate stone carvings." },
  ],
  "Chennai": [
    { name: "Marina Beach Walk", type: "leisure", cost: "0.00", duration: "2.0", description: "Stroll the world's second-longest urban beach at sunrise with fresh sundal and kites." },
    { name: "Kapaleeshwarar Temple", type: "culture", cost: "0.00", duration: "1.5", description: "A 7th-century Dravidian temple with a towering gopuram in the heart of Mylapore." },
    { name: "Government Museum", type: "culture", cost: "15.00", duration: "2.5", description: "One of India's oldest museums with Chola bronzes, archaeological finds, and natural history." },
  ],
  "Kolkata": [
    { name: "Victoria Memorial", type: "sightseeing", cost: "30.00", duration: "2.5", description: "Majestic white marble monument built in memory of Queen Victoria, now a world-class museum." },
    { name: "Howrah Bridge Walk", type: "sightseeing", cost: "0.00", duration: "1.0", description: "Walk across India's busiest cantilever bridge spanning the Hooghly River." },
    { name: "Park Street Food Trail", type: "food", cost: "400.00", duration: "2.5", description: "Sample kathi rolls, mishti doi, and biryani along Kolkata's most iconic food street." },
  ],
  "Rishikesh": [
    { name: "White Water Rafting", type: "adventure", cost: "600.00", duration: "4.0", description: "Tackle Grade III–IV rapids on the Ganges through a stunning Himalayan gorge." },
    { name: "Laxman Jhula Bridge", type: "sightseeing", cost: "0.00", duration: "1.5", description: "Cross the iconic suspension bridge over the Ganges and explore the temple-dotted banks." },
    { name: "Yoga & Meditation Class", type: "wellness", cost: "500.00", duration: "2.0", description: "Join a session at one of Rishikesh's world-renowned yoga ashrams on the Ganges bank." },
  ],
  "Amritsar": [
    { name: "Golden Temple", type: "culture", cost: "0.00", duration: "3.0", description: "The Harmandir Sahib — Sikhism's holiest shrine, shimmering in gold above the sacred Amrit Sarovar." },
    { name: "Wagah Border Ceremony", type: "culture", cost: "0.00", duration: "3.0", description: "The theatrical flag-lowering ceremony at the India-Pakistan border — unmissable patriotic spectacle." },
    { name: "Amritsari Kulcha Breakfast", type: "food", cost: "150.00", duration: "1.5", description: "Enjoy the iconic stuffed bread with chana masala at a legendary roadside dhaba." },
  ],
  "Mysuru": [
    { name: "Mysore Palace", type: "culture", cost: "200.00", duration: "2.5", description: "One of India's most visited sites — a magnificent Indo-Saracenic palace lit by 97,000 bulbs on Sundays." },
    { name: "Chamundi Hills", type: "sightseeing", cost: "0.00", duration: "2.0", description: "Climb or drive to the hilltop Chamundeshwari Temple overlooking the entire city." },
    { name: "Mysore Silk & Sandalwood Market", type: "shopping", cost: "0.00", duration: "1.5", description: "Pick up world-famous Mysore silk sarees and pure sandalwood products at the government emporium." },
  ],
  "Leh": [
    { name: "Pangong Lake", type: "nature", cost: "400.00", duration: "8.0", description: "A surreal high-altitude lake at 4,350 m that changes colour from blue to green to red — pure magic." },
    { name: "Thiksey Monastery", type: "culture", cost: "50.00", duration: "2.0", description: "Dramatic hilltop monastery with a 15-metre Maitreya Buddha statue and sweeping valley views." },
    { name: "Khardung La Pass", type: "adventure", cost: "0.00", duration: "5.0", description: "Drive or bike to one of the world's highest motorable passes at 5,359 metres." },
  ],
};

async function seed() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("demo123", 10);
  await db.insert(usersTable)
    .values({ email: "demo@traveloop.com", passwordHash, name: "Demo User", isAdmin: true })
    .onConflictDoNothing();
  console.log("Created demo user: demo@traveloop.com / demo123");

  await db.delete(activitiesTable);
  await db.delete(citiesTable);
  console.log("Cleared existing cities and activities");

  const insertedCities = await db.insert(citiesTable).values(cities).returning();
  console.log(`Seeded ${insertedCities.length} Indian cities`);

  const cityIdByName = Object.fromEntries(insertedCities.map(c => [c.name, c.id]));

  const activityRows = Object.entries(activitiesByCityName).flatMap(([cityName, acts]) => {
    const cityId = cityIdByName[cityName];
    if (!cityId) return [];
    return acts.map(a => ({ ...a, cityId }));
  });

  const insertedActivities = await db.insert(activitiesTable).values(activityRows).returning();
  console.log(`Seeded ${insertedActivities.length} activities`);

  console.log("Done.");
  await pool.end();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
