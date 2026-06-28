# ⚽ Football Analytics

A modern, full-stack football analytics platform built with **Next.js 16**, providing live match tracking, historical statistics, team profiles, player data, and tournament coverage — all powered by the **football-data.org** API with Redis caching.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss)

---

## ✨ Features

- 🏆 **FIFA World Cup 2026** — Live results and upcoming fixtures grouped by date
- 📅 **League Coverage** — EPL, UCL, Bundesliga, La Liga, Serie A, Ligue 1 with seasonal data
- ⚡ **Live Match Tracking** — In-play scores with auto-refresh
- 📊 **Match Stats** — Goal scorers, assists, yellow/red cards, substitutions, and a full match timeline
- 👥 **Team Pages** — Squad browser with search, position filter, recent results & upcoming fixtures
- 👤 **Player Profiles** — Bio, current club, contract info, and recent match appearances
- 🔍 **Global Search** — Search teams, leagues, and players (including WC squads)
- 📈 **Statistics** — League standings, form guide, goal difference
- 🗓️ **Matches Centre** — Browse results/fixtures by competition, grouped by date

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, React Server Components) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + Framer Motion |
| UI Components | Radix UI + Lucide React + Recharts |
| Data Source | [football-data.org](https://www.football-data.org/) API v4 |
| Caching | Upstash Redis (Cache-Aside pattern) |
| Database | Neon PostgreSQL + Prisma ORM (schema ready) |
| Deployment | Vercel |

---

## 🗂️ Project Structure

```
football-analytics/
├── app/                        # Next.js App Router pages & API routes
│   ├── api/                    # Route handlers
│   │   ├── competitions/       # Competition metadata & standings
│   │   ├── matches/            # Live, results, fixtures, FD match detail
│   │   ├── teams/fd/           # Team detail + match history (football-data.org)
│   │   ├── players/fd/         # Player profile (football-data.org)
│   │   └── search/             # Unified team/league/player search
│   ├── league/[id]/            # League page (standings, results, fixtures)
│   ├── match/fd/[id]/          # Match detail page (events, timeline, officials)
│   ├── matches/                # Matches centre
│   ├── player/fd/[id]/         # Player profile page
│   ├── search/                 # Search results page
│   ├── statistics/             # Statistics & analytics
│   └── team/[id]/              # Team page (squad, results, info)
├── components/                 # Shared UI components
├── lib/                        # Core utilities
│   ├── football-data.ts        # football-data.org HTTP client
│   ├── api-client.ts           # Browser-side API client
│   ├── cache.ts                # Redis cache-aside wrapper + TTL constants
│   └── redis.ts                # Upstash Redis connection
├── server/services/            # Business logic / normalization layer
│   ├── football-data.service.ts
│   └── api-football.service.ts
├── types/
│   ├── api.ts                  # Normalized internal types
│   └── external.ts             # Raw API response types (FD + API-Football)
└── prisma/
    └── schema.prisma           # DB schema (ready for future DB-backed features)
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- A [football-data.org](https://www.football-data.org/client/register) API key (free tier works)
- An [Upstash Redis](https://upstash.com/) database (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/your-username/football-analytics.git
cd football-analytics
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# football-data.org API (free tier supported)
FOOTBALL_DATA_KEY=your_football_data_api_key

# Upstash Redis (Cache-Aside layer)
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Optional: Neon PostgreSQL (for future DB features)
DATABASE_URL=postgres://...

# Public API base (used by client-side fetches)
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🔌 Data Architecture

```
Browser
  │
  ▼
Next.js Route Handler  (app/api/...)
  │
  ├──► Upstash Redis Cache  ──► CACHE HIT ──► return cached data
  │
  └──► football-data.org API v4  ──► Normalize ──► Cache ──► return
```

### Cache TTLs

| Data Type | TTL |
|---|---|
| Live matches / events | 60 seconds |
| Fixtures | 30 minutes |
| Results | 30 minutes |
| Standings | 1 hour |
| Team / Player profiles | 24 hours |
| Competition metadata | 24 hours |

---

## 📡 API Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/competitions` | All supported competitions |
| `GET /api/competitions/:id/standings?season=` | League standings |
| `GET /api/matches/live` | Live matches (all competitions) |
| `GET /api/matches/fixtures?competition=&season=` | Upcoming fixtures |
| `GET /api/matches/results?competition=&season=` | Recent results |
| `GET /api/matches/fd/:id` | Match detail with events (goals, cards, subs) |
| `GET /api/teams/fd/:id` | Team profile with full squad |
| `GET /api/teams/fd/:id/matches` | Team recent results & fixtures |
| `GET /api/players/fd/:id` | Player profile + recent matches |
| `GET /api/search?q=` | Search teams, leagues & players |

---

## 🌍 Supported Competitions

| Code | Competition | Season |
|---|---|---|
| `WC` | FIFA World Cup 2026 | 2026 |
| `PL` | Premier League | 2025/26 |
| `CL` | UEFA Champions League | 2025/26 |
| `BL1` | Bundesliga | 2025/26 |
| `PD` | La Liga | 2025/26 |
| `SA` | Serie A | 2025/26 |
| `FL1` | Ligue 1 | 2025/26 |
| `EC` | UEFA European Championship | 2024 |

---

## 🛠️ Scripts

```bash
npm run dev      # Start development server (Turbopack)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## 📝 Notes

- The **PostgreSQL database** schema (`prisma/schema.prisma`) is defined but not yet wired to reads/writes — the app currently uses the Redis cache-aside pattern exclusively.
- The **football-data.org free tier** supports all listed competitions. Detailed match events (goals, cards, substitutions) are available for most competitions.
- **Player search** works by searching through squad data fetched from team endpoints — there is no native player search endpoint in the free tier.

---

## 📄 License

MIT © 2026
