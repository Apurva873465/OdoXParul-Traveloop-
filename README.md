# Traveloop — AI-Powered Travel Planner

An AI-powered travel planning web app for planning multi-city trips with itinerary building, budget tracking, packing lists, notes, and AI trip generation.

> 📁 **Full project zip file:** [Download from Google Drive](https://drive.google.com/file/d/1pVMe-PFFMZUfReIHVPkAbCEeetcHwt6L/view?usp=sharing)

---

## Features

- Plan multi-city trips with day-by-day itineraries and stop management
- Generate complete AI itineraries from a destination + preferences form
- Chat with an AI travel assistant (optionally with trip context)
- Track budget by category with charts and over/under-budget indicator
- Manage packing checklists with AI-generated suggestions
- Write travel notes/journal entries per trip
- Share trips publicly via a shareable link
- Browse 15 pre-seeded world cities and 33 curated activities
- View admin analytics (user counts, popular cities, trip stats)

---

## Tech Stack

- **Runtime:** Node.js 24, TypeScript 5.9, pnpm workspaces
- **Frontend:** React 19 + Vite + Wouter + TanStack Query + shadcn/ui + Recharts
- **API:** Express 5 + express-session + bcryptjs
- **Database:** PostgreSQL 16 + Drizzle ORM
- **Validation:** Zod (v4), drizzle-zod
- **AI:** OpenAI gpt-5.4 via Replit AI Integrations
- **Auth:** Session-based (express-session, bcryptjs hash)
- **API codegen:** Orval (from OpenAPI spec)
- **Build:** esbuild

---

## Project Structure

```
.
├── artifacts/
│   ├── api-server/        # Express API server (port 8080)
│   └── traveloop/         # React + Vite frontend (port 8081)
├── lib/
│   ├── api-spec/          # OpenAPI contract (source of truth)
│   ├── api-zod/           # Generated Zod schemas
│   ├── api-client-react/  # Generated TanStack Query hooks
│   ├── db/                # Drizzle ORM schemas & config
│   └── integrations-openai-ai-server/
├── scripts/               # Workspace utility scripts
├── .replit                # Replit configuration
├── replit.nix             # Nix environment config
├── pnpm-workspace.yaml    # pnpm workspace config
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 24+
- pnpm 10+
- PostgreSQL 16+

### Environment Variables

Create a `.env` file or set these in your environment:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/traveloop
SESSION_SECRET=your-secret-key-here
PORT=8080          # for API server
BASE_PATH=/        # for frontend (Vite)
```

### Install Dependencies

```bash
pnpm install
```

### Push Database Schema

```bash
pnpm --filter @workspace/db run push
```

### Run in Development

Start the API server (port 8080):

```bash
pnpm --filter @workspace/api-server run dev
```

Start the frontend (port 8081):

```bash
PORT=8081 BASE_PATH=/ pnpm --filter @workspace/traveloop run dev
```

### Build for Production

```bash
pnpm run build
```

---

## Running on Replit

This project is configured for Replit with PostgreSQL 16 and Node.js 24. Simply open it in Replit and click **Run** — the workflow is pre-configured.

Required Replit secrets:
- `DATABASE_URL`
- `SESSION_SECRET`

---

## Demo Credentials

```
Email:    demo@traveloop.com
Password: demo123
```

---

## API

The OpenAPI spec lives at `lib/api-spec/openapi.yaml` and is the source of truth for all routes. After any spec change, regenerate hooks and Zod schemas:

```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## Database Schema

Drizzle ORM schemas are in `lib/db/src/schema/` covering: users, trips, stops, cities, activities, packing, notes, budgets.

After adding new schema files, rebuild the db lib:

```bash
cd lib/db && npx tsc -p tsconfig.json
```

---

## Design

- No emojis in the UI
- Terracotta/warm orange primary color palette (sunset tones)
- Serif font for headings (Georgia), sans-serif body (Inter)
- Information-dense but not cluttered
