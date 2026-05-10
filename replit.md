# Traveloop

AI-powered travel planning web app for planning multi-city trips with itinerary building, budget tracking, packing lists, notes, and AI trip generation.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied via `/api`)
- `pnpm --filter @workspace/traveloop run dev` — run the frontend (Vite dev server)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TanStack Query + shadcn/ui + Recharts
- API: Express 5 + express-session + bcryptjs
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- AI: OpenAI gpt-5.4 via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)
- Auth: Session-based (express-session, bcryptjs hash)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for all routes)
- `lib/db/src/schema/` — Drizzle ORM schemas (users, trips, stops, cities, activities, packing, notes, budgets)
- `lib/api-zod/` — Generated Zod schemas for request/response validation
- `lib/api-client-react/` — Generated TanStack Query hooks for frontend
- `artifacts/api-server/src/routes/` — All Express route handlers
- `artifacts/traveloop/src/pages/` — All React pages (14 total)
- `artifacts/traveloop/src/components/layout/AppLayout.tsx` — Sidebar layout

## Architecture decisions

- Contract-first API design: OpenAPI spec drives Zod validation and React Query hooks via Orval codegen
- Session-based auth (no JWTs) — cookies with httpOnly + secure flags
- All DB queries use Drizzle ORM — no raw SQL in route handlers
- City/activity data is seeded at setup time; AI generates content dynamically
- Share tokens use nanoid (12 chars) for public trip sharing

## Product

Traveloop lets users:
1. Plan multi-city trips with day-by-day itineraries and stop management
2. Generate complete AI itineraries from a destination + preferences form
3. Chat with an AI travel assistant (optionally with trip context)
4. Track budget by category with charts and over/under-budget indicator
5. Manage packing checklists with AI-generated suggestions
6. Write travel notes/journal entries per trip
7. Share trips publicly via a shareable link
8. Browse 15 pre-seeded world cities and 33 curated activities
9. View admin analytics (user counts, popular cities, trip stats)

## User preferences

- No emojis in the UI
- Terracotta/warm orange primary color palette (sunset tones)
- Serif font for headings (Georgia), sans-serif body (Inter)
- Information-dense but not cluttered; reward time spent in the app

## Gotchas

- After adding new schema files, rebuild lib/db: `cd lib/db && npx tsc -p tsconfig.json`
- After changing OpenAI integration, rebuild: `cd lib/integrations-openai-ai-server && npx tsc -p tsconfig.json --skipLibCheck --noEmitOnError false`
- Must run codegen after any OpenAPI spec change: `pnpm --filter @workspace/api-spec run codegen`
- API server bundles everything via esbuild; routes import from `@workspace/db` and `@workspace/integrations-openai-ai-server`
- Session cookie `sameSite: "none"` in production required for cross-origin requests through Replit proxy

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Demo user: demo@traveloop.com / demo123
- 15 cities and 33 activities are pre-seeded in the DB
