# Traffic & Ads Manager — Project Walkthrough & Knowledge Base

> Complete technical reference for understanding, maintaining, and extending the project.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Repository Structure](#2-repository-structure)
3. [Environment Setup](#3-environment-setup)
4. [Backend Walkthrough](#4-backend-walkthrough)
5. [Frontend Walkthrough](#5-frontend-walkthrough)
6. [Database Layer](#6-database-layer)
7. [Real-Time System (Socket.io)](#7-real-time-system-socketio)
8. [Google Analytics 4 Integration](#8-google-analytics-4-integration)
9. [Security Model](#9-security-model)
10. [API Reference](#10-api-reference)
11. [Data Flow Diagrams](#11-data-flow-diagrams)
12. [Known Quirks & Decisions](#12-known-quirks--decisions)
13. [How to Extend the Project](#13-how-to-extend-the-project)
14. [Troubleshooting Guide](#14-troubleshooting-guide)

---

## 1. Project Overview

**Traffic & Ads Manager** is a full-stack single-page application that consolidates website traffic analytics and advertising campaign performance into one unified dashboard.

### Core Capabilities

| Feature | Description |
|---------|-------------|
| Live Dashboard | Real-time active users, active page list, recent events — updates every 5 seconds via WebSocket |
| Analytics | GA4-sourced or database-sourced daily metrics: users, sessions, page views, bounce rate, acquisition by source |
| Ads Management | CRUD interface for ad campaigns with ROI, CTR, and conversion tracking |
| System Logs | Structured event log capturing API syncs, user activity, and errors |

### What "Demo Mode" Means

When `GA4_PROPERTY_ID` is **not** set in `server/.env`, the app runs entirely on local data:
- **Historical data** (Analytics, Ads, Logs) → served from the seeded SQLite database
- **Live data** (Dashboard real-time widget) → server generates randomised plausible numbers every 5 seconds

This means the app is fully functional without any Google account or external service.

---

## 2. Repository Structure

```
traffic-ads-manager/
├── .env.example                   Template for environment variables
├── .gitignore                     Ignores node_modules, .env, prisma/dev.db
├── docs/
│   ├── presentation.md            PowerPoint-ready slide content
│   └── project-walkthrough.md     This document
│
├── server/                        Node.js / Express backend
│   ├── .env                       Runtime secrets (not committed)
│   ├── package.json
│   ├── server.js                  Entry point — creates HTTP server, mounts Socket.io
│   ├── src/
│   │   ├── app.js                 Express app factory — middleware + routes
│   │   ├── controllers/
│   │   │   ├── analyticsController.js
│   │   │   ├── adsController.js
│   │   │   └── logsController.js
│   │   ├── services/
│   │   │   ├── ga4Service.js      GA4 Data API wrapper
│   │   │   ├── snapshotService.js Reads/writes AnalyticsSnapshot records
│   │   │   ├── adsService.js      Campaign CRUD
│   │   │   └── logsService.js     System log CRUD
│   │   ├── routes/
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── adsRoutes.js
│   │   │   └── logsRoutes.js
│   │   ├── middleware/
│   │   │   ├── auth.js            requireApiKey middleware
│   │   │   ├── errorHandler.js    Central error formatter
│   │   │   └── validate.js        express-validator helper
│   │   ├── socket/
│   │   │   └── socketHandlers.js  Socket.io setup + live broadcast
│   │   ├── jobs/
│   │   │   └── dailySnapshot.js   node-cron job at 00:05 UTC daily
│   │   └── utils/
│   │       ├── logger.js          Winston logger config
│   │       └── dateUtils.js       yesterday(), formatDate() helpers
│   └── prisma/
│       ├── schema.prisma          4 models: TrafficLog, AdCampaign, AnalyticsSnapshot, SystemLog
│       ├── migrations/            SQL migration history (auto-generated)
│       ├── seed.js                Populates demo data
│       └── dev.db                 SQLite database file (created after migration)
│
└── client/                        React / Vite frontend
    ├── .env                       Vite env variables (VITE_ prefix)
    ├── vite.config.js             Vite config — proxy /api → port 8000
    ├── index.html                 Single HTML shell
    ├── package.json
    └── src/
        ├── App.jsx                Router setup with BrowserRouter
        ├── main.jsx               React entry — wraps App in FilterProvider
        ├── index.css              Global dark-theme CSS variables + utilities
        ├── pages/
        │   ├── Dashboard.jsx      / — Live widget + historical KPIs
        │   ├── Analytics.jsx      /analytics — Charts + acquisition + top pages
        │   ├── Ads.jsx            /ads — Campaign metrics + table
        │   └── Logs.jsx           /logs — Paginated filterable event log
        ├── components/
        │   ├── Dashboard/         MetricCard, LiveUsersWidget, ActivePagesTable, RecentEventsLog
        │   ├── Analytics/         PageViewsChart, AcquisitionChart, SessionMetrics
        │   ├── Ads/               AdsMetricCard, CampaignTable, ROIChart
        │   ├── Filters/           DateRangePicker
        │   ├── Layout/            Sidebar, Header, Layout (shell wrapper)
        │   └── Logs/              SystemLogsTable
        ├── context/
        │   └── FilterContext.jsx  Global date range + source filter state
        ├── hooks/
        │   ├── useSocket.js       Module-level Socket.io singleton
        │   ├── useAnalytics.js    Fetches all analytics data, re-fetches on filter change
        │   └── useCampaigns.js    Fetches campaigns and aggregate metrics
        ├── services/
        │   ├── api.js             Thin fetch wrapper — attaches x-api-key
        │   ├── analyticsService.js
        │   ├── adsService.js
        │   └── logsService.js
        └── utils/
            └── formatters.js      formatNumber, formatPercent, formatDuration, formatCurrency
```

---

## 3. Environment Setup

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- No database server required (SQLite is bundled)

### server/.env

```env
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# API key — must match VITE_API_KEY in client/.env
API_KEY=8cc674d9e959f97cefe3a1b1fb84c4264c9f14ad81aae4f174beca3497511274

# SQLite database file (relative to server/)
DATABASE_URL="file:./prisma/dev.db"

# GA4 — leave blank for demo mode
GA4_MEASUREMENT_ID=
GA4_PROPERTY_ID=
GA4_SERVICE_ACCOUNT_JSON=

LOG_LEVEL=info
```

### client/.env

```env
VITE_API_URL=http://localhost:8000/api
VITE_SOCKET_URL=http://localhost:8000
VITE_GA4_MEASUREMENT_ID=
VITE_API_KEY=8cc674d9e959f97cefe3a1b1fb84c4264c9f14ad81aae4f174beca3497511274
```

> **Important:** `VITE_` prefix is required for Vite to expose variables to the browser. Variables without it are invisible to React.

### First-Time Setup Commands

```bash
# Backend
cd server
npm install
npx prisma migrate dev --name init   # creates dev.db + applies schema
node prisma/seed.js                  # loads demo data
npm run dev                          # starts on port 8000

# Frontend (separate terminal)
cd client
npm install
npm run dev                          # starts on port 5173
```

### Available npm Scripts (server)

| Script | Command | Description |
|--------|---------|-------------|
| `npm run dev` | `nodemon server.js` | Development server with auto-restart |
| `npm start` | `node server.js` | Production start |
| `npm run prisma:migrate` | `prisma migrate dev` | Apply schema changes |
| `npm run prisma:seed` | `node prisma/seed.js` | (Re-)seed demo data |
| `npm run prisma:studio` | `prisma studio` | Visual DB browser at port 5555 |

---

## 4. Backend Walkthrough

### 4.1 Entry Point — `server.js`

```
server.js
  ├── require('dotenv').config()       loads .env
  ├── const server = http.createServer(app)
  ├── initSocket(server)               attaches Socket.io
  ├── startDailySnapshotJob()          schedules cron
  └── server.listen(PORT)              starts on PORT=8000
```

`server.js` does NOT use `app.listen()` directly. It creates a bare `http.Server` from the Express app and passes it to Socket.io's `new Server(httpServer, ...)`. This is required because Socket.io needs to intercept the raw HTTP upgrade event for WebSocket connections.

### 4.2 Express App — `src/app.js`

Middleware order matters:

```
1. helmet()              → security headers
2. cors(options)         → allows only CLIENT_URL origin
3. express.json()        → parse JSON bodies up to 1MB
4. GET /health           → no auth, returns { status: "ok" }
5. /api/analytics        → analyticsRoutes (auth applied inside)
6. /api/ads              → adsRoutes
7. /api/logs             → logsRoutes
8. errorHandler          → MUST be last middleware
```

### 4.3 Route → Controller → Service Pattern

Every resource follows the same three-layer pattern:

```
Request → Route → Middleware (auth, validate) → Controller → Service → Prisma → SQLite
```

**Example:** `GET /api/analytics/overview`

```
analyticsRoutes.js
  └── router.get('/overview', requireApiKey, analyticsController.getOverview)

analyticsController.js
  └── getOverview(req, res, next)
        ├── reads req.query.startDate, endDate
        ├── calls snapshotService.getSnapshots({ startDate, endDate })
        ├── reduces array → totals + avgBounceRate + avgDuration
        └── res.json({ success: true, data: { ... } })

snapshotService.js
  └── getSnapshots({ startDate, endDate })
        ├── prisma.analyticsSnapshot.findMany({ where: { date: { gte, lte } } })
        └── maps rows: JSON.parse(topPages), JSON.parse(topSources)
```

### 4.4 Error Handler — `src/middleware/errorHandler.js`

All controllers call `next(error)` on failure. The central error handler formats the response:

```js
// If error has a .status property, use it; otherwise 500
res.status(err.status || 500).json({
  success: false,
  error: err.message || 'Internal server error',
});
```

Always pass errors to `next()` — never catch and swallow them in controllers.

### 4.5 Authentication — `src/middleware/auth.js`

```js
const requireApiKey = (req, _res, next) => {
  const key = req.headers['x-api-key'];
  if (!key || key !== process.env.API_KEY) {
    return next(createError(401, 'Unauthorized: invalid or missing API key'));
  }
  next();
};
```

- Applied per-route (not globally) so `/health` remains public
- The key is a SHA-256 hex string stored in `.env` → matched via strict equality
- Front-end sends it via `defaultHeaders()` in `client/src/services/api.js`

### 4.6 Daily Snapshot Job — `src/jobs/dailySnapshot.js`

```
node-cron: "5 0 * * *"   (00:05 UTC every day)
  └── runSnapshotJob()
        ├── date = yesterday() (YYYY-MM-DD)
        ├── snapshotService.captureSnapshot(date)
        │     ├── ga4.getDailyTotals(date)
        │     ├── ga4.getPageMetrics(date, date)
        │     └── prisma.analyticsSnapshot.upsert(...)
        └── logsService.createLog({ level:'info', category:'api_sync', ... })
```

If GA4 credentials are absent, `captureSnapshot` calls `ga4.getDailyTotals` which will throw, causing the job to log an error entry and continue. No crash.

---

## 5. Frontend Walkthrough

### 5.1 App Shell

```
main.jsx
  └── <FilterProvider>          injects date-range context
        └── <BrowserRouter>
              └── <App>
                    └── <Layout>         sidebar + header shell
                          └── <Routes>
                                / → Dashboard
                                /analytics → Analytics
                                /ads → Ads
                                /logs → Logs
```

### 5.2 FilterContext — Global State

`FilterContext.jsx` is the single source of truth for the active date filter:

```js
// Default state
{
  startDate: "2026-04-22",   // 30 days ago
  endDate: "2026-05-21",     // today
  source: "",                 // traffic source filter (empty = all)
}
```

Every page uses `const { filters } = useFilter()`. When the user changes the date range in the `DateRangePicker`, the context updates and all `useEffect` hooks that depend on `filters.startDate / filters.endDate` re-trigger automatically.

### 5.3 Custom Hooks

**`useAnalytics`**
- Fires 4 parallel API calls: `getOverview`, `getPages`, `getAcquisition`, `getSnapshots`
- Returns `{ overview, pages, acquisition, snapshots, loading, error, refetch }`
- Re-fetches when `filters.startDate`, `filters.endDate`, or `filters.source` changes

**`useCampaigns`**
- Fires 2 parallel calls: campaign list + aggregate metrics
- Returns `{ campaigns, metrics, loading, error, refetch }`
- Accepts `{ status }` argument to filter campaigns

**`useSocket`**
- Module-level singleton pattern — only ONE WebSocket connection exists regardless of how many components call `useSocket()`
- On mount: `refCount++`, creates socket if `refCount === 1`
- On unmount: `refCount--`, disconnects socket if `refCount === 0`
- Subscribes to `live:metrics` events, stores latest value in module-level `latestMetrics`
- New hook instances immediately get the latest known value (no blank initial state)

### 5.4 API Service Layer

`client/src/services/api.js` is a thin fetch wrapper:

```js
// All requests automatically get x-api-key header
const defaultHeaders = () => ({
  'Content-Type': 'application/json',
  'x-api-key': import.meta.env.VITE_API_KEY || '',
});
```

Query parameters with `undefined`, `null`, or `''` are automatically stripped before building the URL string. This prevents `?source=&startDate=undefined` in API calls.

### 5.5 Formatters — `client/src/utils/formatters.js`

| Function | Input | Output | Notes |
|----------|-------|--------|-------|
| `formatNumber(v)` | `123894` | `"123,894"` | Uses `toLocaleString()` |
| `formatPercent(v)` | `0.495` | `"49.5%"` | **Input must be 0–1 ratio** |
| `formatDuration(s)` | `153` | `"2m 33s"` | Input in seconds |
| `formatCurrency(v)` | `1500.5` | `"$1,500.50"` | USD by default |
| `formatDate(d)` | `Date` | `"2026-05-21"` | ISO date string |
| `subtractDays(d, n)` | `Date, 30` | `Date` | Used for default date range |

> **Critical:** `formatPercent` multiplies by 100. The API returns bounce rate as a percentage (e.g. 49.5), so you must divide by 100 before calling `formatPercent`. Example: `formatPercent((value ?? 0) / 100)`.

### 5.6 Vite Proxy

`client/vite.config.js` proxies `/api` requests to the backend during development:

```js
server: {
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true }
  }
}
```

This means you can also call `/api/...` directly (without the full URL) in development. In production, you would configure Nginx or a similar reverse proxy to do the same.

---

## 6. Database Layer

### 6.1 Prisma Schema (`server/prisma/schema.prisma`)

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // "file:./prisma/dev.db"
}
```

### 6.2 Models

**`TrafficLog`** — One row per page per day (from GA4 or manual import)
```
page, source, medium, campaign, sessions, pageViews,
bounceRate (Float%), avgDuration (seconds), date (DateTime), created_at, updated_at
```

**`AdCampaign`** — One row per campaign (cumulative totals)
```
name, source, medium, clicks, impressions, conversions,
cost, revenue, status (active|paused|ended), startDate, endDate, created_at, updated_at
```

**`AnalyticsSnapshot`** — One row per day (aggregate of all pages)
```
date (unique), totalUsers, newUsers, sessions, pageViews,
bounceRate (Float%), avgDuration (seconds),
topPages (String → JSON array), topSources (String → JSON array)
```

**`SystemLog`** — One row per event
```
level (info|warn|error), category (user_activity|api_sync|system_error),
message, metadata (String → JSON object), created_at, updated_at
```

### 6.3 SQLite and JSON Fields

SQLite does not support Prisma's native `Json` type. The `topPages`, `topSources`, and `metadata` fields are stored as `String` and manually serialised/deserialised:

- **On write:** `JSON.stringify(value)` before passing to Prisma
- **On read:** `JSON.parse(value)` after receiving from Prisma

This serialisation happens in:
- `server/src/services/snapshotService.js` — `topPages`, `topSources`
- `server/src/services/logsService.js` — `metadata`
- `server/prisma/seed.js` — `metadata`

### 6.4 Seed Data

`server/prisma/seed.js` populates:
- **4 AdCampaigns** (Google CPC, Facebook Social, Twitter Promoted, Email Newsletter)
- **30 days of AnalyticsSnapshots** (daily totals with topPages and topSources JSON)
- **7 days of TrafficLogs** (per-page daily entries for 6 pages × 4 sources)
- **6 SystemLogs** (mix of info/warn/error across categories)

Re-run with: `node prisma/seed.js` (it deletes all existing rows first via `deleteMany()`).

### 6.5 Prisma Studio (Visual DB Browser)

```bash
cd server
npx prisma studio
# Opens at http://localhost:5555
```

---

## 7. Real-Time System (Socket.io)

### Connection Flow

```
1. Client loads page → useSocket() creates io(SOCKET_URL)
2. Socket connects → socket.emit("subscribe:live")
3. Server: socket.join("live") room
4. Server: setInterval every 5000ms
     ├── if room "live" is empty → skip (saves API quota)
     ├── if GA4_PROPERTY_ID set → call GA4 Realtime API
     └── else → generateSimulatedMetrics()
5. Server: io.to("live").emit("live:metrics", data)
6. Client: socket.on("live:metrics", data) → updates React state
7. React re-renders LiveUsersWidget, ActivePagesTable, RecentEventsLog
```

### Simulated Metrics Shape

```json
{
  "activeUsers": 87,
  "activePages": [
    { "page": "/home",    "activeUsers": 32 },
    { "page": "/pricing", "activeUsers": 21 },
    { "page": "/docs",    "activeUsers": 18 },
    { "page": "/blog",    "activeUsers": 16 }
  ],
  "recentEvents": [
    { "type": "pageview",    "page": "/home",    "source": "google",   "timestamp": "..." },
    { "type": "click",       "page": "/pricing", "source": "direct",   "timestamp": "..." },
    { "type": "form_submit", "page": "/signup",  "source": "facebook", "timestamp": "..." }
  ]
}
```

### WebSocket Warning (Non-Critical)

The browser console shows: _"WebSocket connection to 'ws://localhost:8000/socket.io/...' failed: WebSocket is closed before the connection is established."_

This is **not an error**. Socket.io first establishes a long-polling connection, then attempts to upgrade to WebSocket. During the upgrade handshake window, this warning appears. The connection still succeeds via polling and the status badge will show "Live" within 1–2 seconds.

---

## 8. Google Analytics 4 Integration

### How It Works

The `ga4Service.js` wraps `@google-analytics/data` (Google's official Node.js client for the GA4 Data API).

### Authentication

```js
const credentials = JSON.parse(process.env.GA4_SERVICE_ACCOUNT_JSON || '{}');
const client = new BetaAnalyticsDataClient({ credentials });
```

The service account JSON can be provided:
- As a **file path**: `GA4_SERVICE_ACCOUNT_JSON=/path/to/key.json`
- As an **inline JSON string**: `GA4_SERVICE_ACCOUNT_JSON={"type":"service_account",...}`

### Available GA4 Calls

| Function | GA4 API Method | Returns |
|----------|---------------|---------|
| `getPageMetrics(start, end)` | `runReport` | Per-page sessions, views, bounce rate, duration |
| `getAcquisitionMetrics(start, end)` | `runReport` | Sessions by source/medium |
| `getDailyTotals(date)` | `runReport` | Single-day aggregate totals |
| `getRealtimeActiveUsers()` | `runRealtimeReport` | Current active users count |
| `getRealtimeActivePages()` | `runRealtimeReport` | Active pages + user counts |

### GA4 Fallback Chain

```
GA4_PROPERTY_ID set?
  YES → Call GA4 API
          GA4 fails (quota/auth) → fall back to local SQLite data
  NO  → Use local SQLite data / simulated metrics
```

### Setting Up GA4 (Step by Step)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project or select existing
3. Enable **Google Analytics Data API**
4. Create a **Service Account** (IAM & Admin → Service Accounts)
5. Create a JSON key (Actions → Manage Keys → Add Key → JSON)
6. In GA4 Admin, add the service account email as a **Viewer**
7. Copy the JSON key contents into `GA4_SERVICE_ACCOUNT_JSON` in `server/.env`
8. Set `GA4_PROPERTY_ID` to your property's numeric ID (found in GA4 Admin → Property Settings)

---

## 9. Security Model

### Authentication

Every API route (except `/health`) requires the `x-api-key` header:

```
Request Headers:
  x-api-key: 8cc674d9e959f97cefe3a1b1fb84c4264c9f14ad81aae4f174beca3497511274
```

The key is compared with `process.env.API_KEY` using strict equality (`!==`). A missing or wrong key returns HTTP 401.

### CORS

```js
cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-api-key'],
})
```

Only requests from the configured client origin are accepted. Adding `x-api-key` to `allowedHeaders` is required for the browser's preflight OPTIONS request to pass.

### Helmet Security Headers

`helmet()` sets the following response headers automatically:
- `Content-Security-Policy` — restricts resource loading
- `X-Frame-Options: SAMEORIGIN` — prevents clickjacking
- `X-Content-Type-Options: nosniff` — prevents MIME sniffing
- `Strict-Transport-Security` — enforces HTTPS (when deployed)
- `Referrer-Policy` — controls referrer information

### SQL Injection Prevention

Prisma uses **parameterised queries** internally for all operations. No raw SQL strings are ever built from user input.

### Input Validation

Routes that accept a request body use `express-validator` via the `validate.js` middleware helper. Invalid inputs return HTTP 422 with a structured error response before reaching the controller.

### Secrets Management

- All secrets live in `.env` files
- `.env` files are listed in `.gitignore` — never committed
- `.env.example` contains the shape without real values for new developer onboarding

---

## 10. API Reference

### Authentication

All API endpoints (except `/health`) require:
```
x-api-key: <your API key>
```

### Response Format

**Success:**
```json
{ "success": true, "data": <payload> }
```

**Error:**
```json
{ "success": false, "error": "Error message" }
```

### Analytics Endpoints

#### `GET /health`
No auth required.
```json
{ "status": "ok", "timestamp": "2026-05-22T10:00:00.000Z" }
```

#### `GET /api/analytics/overview`
| Query Param | Type | Description |
|-------------|------|-------------|
| `startDate` | string (YYYY-MM-DD) | Range start |
| `endDate` | string (YYYY-MM-DD) | Range end |

Response `data`:
```json
{
  "totalUsers": 123894,
  "newUsers": 74328,
  "sessions": 167247,
  "pageViews": 396453,
  "avgBounceRate": 49.46,
  "avgDuration": 152.73
}
```
> Note: `avgBounceRate` is a **percentage** (0–100), not a ratio.

#### `GET /api/analytics/pages`
| Query Param | Type | Description |
|-------------|------|-------------|
| `startDate` | string | Range start |
| `endDate` | string | Range end |
| `source` | string | Filter by traffic source |

Response `data`: array of `TrafficLog` records.

#### `GET /api/analytics/acquisition`
Returns sessions grouped by `source` and `medium`.
```json
[
  { "source": "google", "medium": "organic", "sessions": 4992, "pageViews": 12470 },
  { "source": "direct", "medium": "none",    "sessions": 5540, "pageViews": 13841 }
]
```

#### `GET /api/analytics/snapshots`
Returns `AnalyticsSnapshot` records with `topPages` and `topSources` already parsed to arrays.

#### `POST /api/analytics/snapshots/sync`
Manually triggers a GA4 data pull for a specific date.
```json
{ "date": "2026-05-21" }
```

### Ads Endpoints

#### `GET /api/ads`
| Query Param | Type | Description |
|-------------|------|-------------|
| `status` | `active` \| `paused` \| `ended` | Optional status filter |

#### `GET /api/ads/metrics`
Returns aggregate sums across all campaigns:
```json
{
  "totalClicks": 45000,
  "totalImpressions": 2100000,
  "totalConversions": 3200,
  "totalCost": 18500.00,
  "totalRevenue": 64000.00
}
```

#### `POST /api/ads`
Creates a new campaign. Required fields: `name`, `source`, `medium`.

#### `PUT /api/ads/:id`
Updates campaign fields. All fields optional (partial update).

#### `DELETE /api/ads/:id`
Deletes campaign by ID. Returns 404 if not found.

### Logs Endpoints

#### `GET /api/logs`
| Query Param | Type | Description |
|-------------|------|-------------|
| `level` | `info` \| `warn` \| `error` | Filter by severity |
| `category` | `user_activity` \| `api_sync` \| `system_error` | Filter by category |
| `limit` | number | Max results (default 50, max 200) |
| `offset` | number | Pagination offset |

Response: `{ data: [...logs], total: number }`

Each log has `metadata` already parsed from JSON string to object.

#### `POST /api/logs`
```json
{
  "level": "info",
  "category": "user_activity",
  "message": "User exported report",
  "metadata": { "userId": 42, "format": "csv" }
}
```

#### `DELETE /api/logs/:id`

### Socket.io Events

| Direction | Event | Payload |
|-----------|-------|---------|
| Client → Server | `subscribe:live` | none |
| Client → Server | `unsubscribe:live` | none |
| Server → Client | `live:metrics` | `{ activeUsers, activePages, recentEvents }` |

---

## 11. Data Flow Diagrams

### REST Request Lifecycle

```
Browser
  │
  ├── fetch("http://localhost:8000/api/analytics/overview?startDate=2026-04-21&endDate=2026-05-21")
  │   Headers: { "x-api-key": "...", "Content-Type": "application/json" }
  │
  ▼
Express (app.js)
  ├── helmet() — adds security headers
  ├── cors()   — checks Origin header
  ├── Router: /api/analytics
  │     └── GET /overview
  │           ├── requireApiKey() — validates x-api-key
  │           └── analyticsController.getOverview(req, res, next)
  │                 ├── snapshotService.getSnapshots({ startDate, endDate })
  │                 │     └── prisma.analyticsSnapshot.findMany(where: date range)
  │                 ├── reduce rows → totals + avgBounceRate + avgDuration
  │                 └── res.json({ success: true, data: { ... } })
  │
  ▼
Browser
  ├── response.json() → { success: true, data: { totalUsers: 123894, ... } }
  └── setOverview(data) → React re-render
```

### WebSocket Real-Time Flow

```
Browser                              Server
  │                                    │
  ├── io("http://localhost:8000") ─────►│ io.on("connection", socket => ...)
  │                                    │
  ├── socket.emit("subscribe:live") ───►│ socket.join("live")
  │                                    │
  │                                    ├── setInterval(5000ms)
  │                                    │     ├── room "live" empty? → skip
  │                                    │     ├── GA4 configured? → call GA4 API
  │                                    │     └── else → generateSimulatedMetrics()
  │                                    │
  ◄── socket.on("live:metrics", data) ─┤ io.to("live").emit("live:metrics", data)
  │                                    │
  ├── setLiveMetrics(data)             │
  └── React updates UI                 │
```

### Filter Change Flow

```
User clicks "7d" button in DateRangePicker
  │
  ├── FilterContext.setFilters({ startDate: "2026-05-15", endDate: "2026-05-22" })
  │
  ▼
useAnalytics useEffect [filters.startDate, filters.endDate, filters.source]
  ├── fires fetchAll()
  │     ├── Promise.all([getOverview, getPages, getAcquisition, getSnapshots])
  │     └── all four API calls use new date range
  │
  ▼
State updates → re-render all charts and metric cards with new data
```

---

## 12. Known Quirks & Decisions

### Port 8000 (Not 5000)

macOS reserves port 5000 for AirPlay Receiver / Control Center. Attempting to `listen(5000)` will silently fail or conflict. The server uses **port 8000**.

### SQLite JSON Fields Stored as Strings

Prisma 5.22 does not support the `Json` type for SQLite. Three fields (`topPages`, `topSources`, `metadata`) are `String` in the schema and serialised with `JSON.stringify`/`JSON.parse` in the service layer.

If you switch to PostgreSQL or MySQL, change these fields back to `Json?` in `schema.prisma` and remove the manual serialisation in `snapshotService.js` and `logsService.js`.

### `formatPercent` Expects a 0–1 Ratio

The utility function multiplies the input by 100 and appends `%`. However, the database and GA4 API store bounce rates as percentages (0–100). Always divide by 100:

```js
// WRONG
formatPercent(overview.avgBounceRate)   // "4945.7%"

// CORRECT
formatPercent(overview.avgBounceRate / 100)   // "49.5%"
```

### Analytics Page Prop Names

`AcquisitionChart` expects `acquisition` prop (not `data`). `SessionMetrics` expects `pages` prop (not `data`). These prop names are defined in the component function signatures.

### Socket Singleton Pattern

`useSocket.js` uses a module-level `socket` variable. This means:
- The socket is shared across ALL components on ALL pages
- No duplicate connections even if multiple components call `useSocket()`
- The socket persists across React Router page navigations
- The socket only disconnects when `refCount` reaches 0 (all consumers unmounted)

### CJS vs ESM

- **Backend:** CommonJS (`require`/`module.exports`) — no transpilation, full Node.js compatibility
- **Frontend:** ES Modules (`import`/`export`) — Vite requires ESM; enables tree shaking

Do not mix. Adding `"type": "module"` to `server/package.json` would break all `require()` calls.

---

## 13. How to Extend the Project

### Add a New API Endpoint

1. Add the route in `server/src/routes/<resource>Routes.js`
2. Add the handler in `server/src/controllers/<resource>Controller.js`
3. Add business logic in `server/src/services/<resource>Service.js`
4. Add the client-side service call in `client/src/services/<resource>Service.js`
5. Use the data in a page or component

### Add a New Database Model

1. Define the model in `server/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <name>` to generate migration SQL
3. Add seed data in `server/prisma/seed.js` if needed
4. Access via `new PrismaClient().<modelName>.<operation>()`

### Switch to PostgreSQL

1. Change `schema.prisma`: `provider = "postgresql"`, update `url`
2. Change `DATABASE_URL` in `server/.env` to a postgres connection string
3. Change `topPages`, `topSources`, `metadata` fields back from `String?` to `Json?`
4. Remove `JSON.stringify`/`JSON.parse` calls in `snapshotService.js`, `logsService.js`, and `seed.js`
5. Run `npx prisma migrate dev --name postgres-init`

### Add User Authentication

1. Install `jsonwebtoken` and `bcryptjs` on the server
2. Create a `User` model in Prisma
3. Add `POST /api/auth/login` and `POST /api/auth/register` routes
4. Replace or layer `requireApiKey` with JWT middleware
5. Add a login page to the React app using React Router

### Add Alert Notifications

1. Create an `Alert` model (condition, threshold, channel, email/webhook URL)
2. In the daily snapshot job, check metrics against alert thresholds
3. Use `nodemailer` for email or `axios` POST for Slack webhooks
4. Add an Alerts page in the frontend to configure them

---

## 14. Troubleshooting Guide

### Backend Won't Start

**Symptom:** Error on `npm run dev`

**Check:**
```bash
# Is port 8000 already in use?
lsof -i :8000

# Kill it
lsof -ti:8000 | xargs kill -9

# Is the database file missing?
ls server/prisma/dev.db
# If missing, re-run:
cd server && npx prisma migrate dev --name init
```

### Frontend Shows "Offline" Badge

**Symptom:** Header shows "Offline", live user count stays at 0

**Check:**
- Is the backend running? `curl http://localhost:8000/health`
- Is `VITE_SOCKET_URL=http://localhost:8000` set in `client/.env`?
- Wait 2–3 seconds — socket.io may still be completing the WebSocket handshake
- The WebSocket warning in the console (`"WebSocket is closed before..."`) is **normal** — socket.io still connects via polling

### Analytics Page is Blank or Shows Error

**Symptom:** Analytics page shows error state or loading spinner forever

**Check:**
- Is `VITE_API_KEY` in `client/.env` matching `API_KEY` in `server/.env`?
- Open browser DevTools → Network tab → look for 401 (bad API key) or 500 errors on `/api/analytics/overview`
- Test the API directly:
  ```bash
  curl -H "x-api-key: <your_key>" http://localhost:8000/api/analytics/overview
  ```

### Database Errors After Schema Change

**Symptom:** Prisma error about missing column or table

**Fix:**
```bash
cd server
npx prisma migrate dev --name fix
# If stuck, reset completely:
rm prisma/dev.db
npx prisma migrate dev --name init
node prisma/seed.js
```

### Bounce Rate Shows as 4945%

**Cause:** Calling `formatPercent(49.5)` instead of `formatPercent(49.5 / 100)`. The API returns a percentage (0–100), but `formatPercent` expects a ratio (0–1).

**Fix:** Always divide by 100: `formatPercent((value ?? 0) / 100)`

### Prisma `Json` Type Error on SQLite

**Symptom:** `Field can't be of type Json. The current connector does not support the Json type.`

**Fix:** Use `String?` in schema and manually `JSON.stringify`/`JSON.parse`.

### GA4 API Returns No Data

**Symptom:** Analytics page shows zeros after configuring GA4 credentials

**Check:**
1. `GA4_PROPERTY_ID` is the numeric ID only (not `properties/123456789` — just `123456789`)
2. The service account email has **Viewer** role on the GA4 property
3. The **Google Analytics Data API** is enabled in Google Cloud Console
4. The service account JSON is valid: `JSON.parse(process.env.GA4_SERVICE_ACCOUNT_JSON)` should not throw
5. Check system logs in the app (`/logs` page → filter by `api_sync`) for GA4 error messages

---

*End of document — Last updated: May 2026*
