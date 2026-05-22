# Traffic & Ads Manager — Presentation Deck

> **Format guide:** Each `---` separates one slide. Bullet points become slide body text. Code blocks go on a dedicated "code slide" with dark background. Bold phrases = key callout text.

---

## Slide 1 — Title Slide

# Traffic & Ads Manager
### A Unified Real-Time Analytics & Ad Performance Dashboard

**Presented by:** [Your Name]
**Date:** May 2026
**Stack:** React · Node.js · Socket.io · SQLite · GA4

> _Visual suggestion: dark-themed screenshot of the Live Dashboard on the right, title text on the left._

---

## Slide 2 — The Problem

### Marketers & Analysts Face a Fragmented View

- Website traffic lives in **Google Analytics**
- Ad campaign performance lives in **Facebook Ads, Google Ads**
- Live user behaviour is invisible without expensive enterprise tools
- Switching between 3–4 tools = slow decisions, missed opportunities

> **"You can't optimise what you can't see in one place."**

_Visual suggestion: icons of GA, Meta Ads, Google Ads with arrows pointing to a confused person icon._

---

## Slide 3 — The Solution

### One Dashboard. All the Data.

**Traffic & Ads Manager** consolidates:

| What | Where it comes from |
|------|---------------------|
| Real-time active users | GA4 Realtime API / simulated |
| Page-level traffic metrics | GA4 Data API / local DB |
| Ad campaign ROI | Internal database |
| System health logs | Structured event log |

> **Single source of truth** — no tab switching, no manual exports.

---

## Slide 4 — Live Demo Screenshot

### Live Dashboard

- **Real-time active user count** — updates every 5 seconds
- **Active pages list** — which URLs users are on right now
- **Recent events stream** — pageviews, clicks, form submits as they happen
- **Historical KPI cards** — Total Users, Sessions, Page Views, Bounce Rate, Avg. Duration

> _Visual suggestion: full-width screenshot of the Live Dashboard page._

---

## Slide 5 — Analytics Page

### GA4 Metrics, Visualised

- **6 KPI cards** — Total Users, Sessions, Page Views, Bounce Rate, Avg. Duration, New Users
- **Traffic Over Time** — area chart of daily page views vs sessions (30-day default)
- **Acquisition by Source** — horizontal bar chart: Google, Twitter, Facebook, Direct
- **Top Pages table** — per-URL breakdown with bounce rate and session duration

> _Visual suggestion: split screenshot — chart on left, table on right._

---

## Slide 6 — Ads Performance Page

### Campaign ROI at a Glance

- **8 KPI cards** — Total Spend, Revenue, ROI, Clicks, Impressions, CTR, Conversions, Conv. Rate
- **Cost vs Revenue bar chart** — visual ROI comparison per campaign
- **Campaign table** — name, source, status badge, all metrics, edit/delete actions
- **Status filter** — filter campaigns by Active / Paused / Ended

> _Visual suggestion: screenshot of the Ads page with the ROI chart highlighted._

---

## Slide 7 — System Logs Page

### Full Observability

- **Structured event log** — every API sync, user action, and system error is recorded
- **Filter by level** — Info · Warning · Error
- **Filter by category** — User Activity · API Sync · System Error
- **Paginated** — 25 entries per page, navigable
- **Delete logs** — clean up stale entries with one click

> _Use case: Debug a failed GA4 sync, audit which pages users visited, trace errors to their root cause._

---

## Slide 8 — Architecture Overview

### How the System is Built

```
┌─────────────────┐        REST API          ┌──────────────────────┐
│                 │ ◄── x-api-key header ──► │                      │
│   React 18      │                          │   Express 4.18       │
│   (Vite 5)      │ ◄── Socket.io WS ──────► │   + Socket.io 4.7    │
│   Port 5173     │                          │   Port 8000          │
└─────────────────┘                          └──────────┬───────────┘
                                                        │ Prisma ORM
                                                        ▼
                                              ┌─────────────────────┐
                                              │  SQLite Database    │
                                              │  (prisma/dev.db)    │
                                              └─────────────────────┘
                                                        │
                                              ┌─────────▼───────────┐
                                              │  Google Analytics 4  │
                                              │  Data API (optional) │
                                              └─────────────────────┘
```

> _Visual suggestion: convert the ASCII diagram into a clean architecture box diagram._

---

## Slide 9 — Technology Stack

### Chosen For Simplicity & Zero Extra Dependencies

**Backend**
| Package | Purpose |
|---------|---------|
| Express 4.18 | HTTP server, REST API routing |
| Socket.io 4.7 | WebSocket real-time streaming |
| Prisma 5 ORM | Type-safe database queries |
| SQLite (built-in) | Zero-config portable database |
| Winston | Structured logging |
| node-cron | Scheduled daily snapshot job |
| Helmet | Security headers (OWASP) |

**Frontend**
| Package | Purpose |
|---------|---------|
| React 18 | UI component framework |
| Vite 5 | Dev server + build tool |
| React Router v6 | Client-side navigation |
| Recharts 2.12 | Declarative chart library |
| socket.io-client | Real-time connection |

---

## Slide 10 — Database Schema

### 4 Models, Simple & Focused

```
TrafficLog            AdCampaign
──────────────        ──────────────
id                    id
page                  name
source                source (google, facebook…)
medium                medium (cpc, display…)
campaign              clicks / impressions
sessions              conversions
pageViews             cost / revenue
bounceRate            status (active|paused|ended)
avgDuration           startDate / endDate
date                  created_at / updated_at
created_at

AnalyticsSnapshot     SystemLog
──────────────        ──────────────
id                    id
date (unique)         level (info|warn|error)
totalUsers            category
newUsers              message
sessions              metadata (JSON string)
pageViews             created_at
bounceRate
avgDuration
topPages (JSON)
topSources (JSON)
```

---

## Slide 11 — Real-Time Data Flow

### How Live Metrics Reach the Browser

```
Step 1:  Client connects via Socket.io
Step 2:  Client emits  "subscribe:live"  → joins broadcast room
Step 3:  Server polls GA4 Realtime API every 5 seconds
         └── No GA4 credentials? Generates simulated metrics
Step 4:  Server broadcasts  "live:metrics"  to all room subscribers
Step 5:  React hook receives data, updates state → UI re-renders
Step 6:  On disconnect → server skips fetch if room is empty
```

> **Efficiency:** The server only fetches GA4 data when at least one client is subscribed. No wasted API calls.

---

## Slide 12 — Security Design

### OWASP Top 10 Compliant

- **API Key Authentication** — every REST request requires `x-api-key` header
- **Helmet.js** — sets 11 security response headers (CSP, HSTS, X-Frame-Options…)
- **CORS allowlist** — only the configured client origin is accepted
- **Prisma ORM** — parameterised queries, zero SQL injection risk
- **express-validator** — input validation on all POST/PUT endpoints
- **No secrets in source code** — all credentials in `.env` (gitignored)
- **Request size limit** — `express.json({ limit: '1mb' })` prevents payload attacks

---

## Slide 13 — Data Flow: REST API

### Request Lifecycle

```
Browser                     Express                  Prisma / GA4
  │                            │                          │
  ├─ GET /api/analytics/overview                          │
  │   x-api-key: ••••••        │                          │
  │                            ├─ requireApiKey()         │
  │                            ├─ controller.getOverview()│
  │                            │   └─ snapshotService     │
  │                            │       └─ prisma.findMany ─►
  │                            │                     data ◄─
  │                            ├─ aggregate totals        │
  ◄─ { success, data } ────────┤                          │
```

> **Fallback chain:** GA4 configured → use GA4 API → else use local SQLite data.

---

## Slide 14 — Developer Experience

### Running the Project Locally

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Run database migration + seed
cd ../server
npx prisma migrate dev --name init
node prisma/seed.js

# 3. Start backend (port 8000)
npm run dev

# 4. Start frontend (port 5173)
cd ../client && npm run dev
```

**Open:** http://localhost:5173

> No Docker. No PostgreSQL. No cloud account needed. Just Node.js.

---

## Slide 15 — Connecting Real GA4 Data

### Optional: Plug in Your Google Analytics

```bash
# server/.env  — add these three lines:

GA4_PROPERTY_ID=123456789
GA4_MEASUREMENT_ID=G-XXXXXXXXXX
GA4_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
```

**Steps in GA4 Console:**
1. Create a Service Account in Google Cloud Console
2. Grant it **Viewer** role on your GA4 property
3. Download the JSON key → paste into `GA4_SERVICE_ACCOUNT_JSON`
4. Restart the backend

> Once configured, all pages automatically switch from demo data to live GA4 data.

---

## Slide 16 — Key Design Decisions

### Why These Choices Were Made

| Decision | Reason |
|----------|--------|
| **SQLite** instead of PostgreSQL | Zero dependencies, portable `.db` file, no server process needed |
| **CommonJS** on backend | Maximum Node.js compatibility, no transpilation needed |
| **ESM** on frontend | Vite requires ES modules; enables tree shaking |
| **Prisma ORM** | Type safety, migration tooling, easy to swap databases later |
| **Module singleton for Socket** | One WebSocket connection shared across all React pages |
| **Simulated data fallback** | App is fully usable without any external API credentials |
| **FilterContext** | Global date-range filter shared across all pages without prop drilling |

---

## Slide 17 — Folder Structure

### Clean Separation of Concerns

```
traffic-ads-manager/
│
├── server/                     Backend (Node.js / Express)
│   ├── src/
│   │   ├── controllers/        HTTP handlers — thin, delegate to services
│   │   ├── services/           Business logic — GA4, analytics, ads, logs
│   │   ├── routes/             Express router definitions
│   │   ├── middleware/         Auth, validation, error handler
│   │   ├── socket/             Socket.io event handlers + broadcaster
│   │   ├── jobs/               Cron job: daily GA4 snapshot
│   │   └── utils/              Logger, date helpers
│   └── prisma/
│       ├── schema.prisma       Database schema (4 models)
│       ├── migrations/         SQL migration files
│       └── seed.js             Demo data seeder
│
└── client/                     Frontend (React / Vite)
    └── src/
        ├── pages/              Route-level page components
        ├── components/         Reusable UI components by feature
        ├── hooks/              useSocket, useAnalytics, useCampaigns
        ├── services/           Fetch wrappers for each API resource
        ├── context/            FilterContext (global date range)
        └── utils/              Number/date/currency formatters
```

---

## Slide 18 — API Endpoints Reference

### Complete REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check (no auth) |
| GET | `/api/analytics/overview` | Aggregate KPIs for date range |
| GET | `/api/analytics/pages` | Per-page metrics |
| GET | `/api/analytics/acquisition` | Traffic by source/medium |
| GET | `/api/analytics/snapshots` | Historical daily snapshots |
| POST | `/api/analytics/snapshots/sync` | Trigger manual GA4 sync |
| GET | `/api/ads` | List campaigns (filter by status) |
| GET | `/api/ads/metrics` | Aggregate ad KPIs |
| POST | `/api/ads` | Create campaign |
| PUT | `/api/ads/:id` | Update campaign |
| DELETE | `/api/ads/:id` | Delete campaign |
| GET | `/api/logs` | Paginated system logs |
| POST | `/api/logs` | Create log entry |
| DELETE | `/api/logs/:id` | Delete log entry |

**Socket.io Events**
- Client emits: `subscribe:live` / `unsubscribe:live`
- Server emits: `live:metrics` (every 5 seconds to subscribed clients)

---

## Slide 19 — What Can Be Extended Next

### Roadmap Possibilities

- **Authentication** — JWT login flow, user roles (admin vs viewer)
- **Multi-property support** — manage multiple GA4 properties from one dashboard
- **Alert system** — email/Slack notifications when bounce rate spikes or ad spend exceeds budget
- **Data export** — CSV/PDF download of any report
- **Campaign creation form** — full UI to create/edit campaigns (backend already supports it)
- **PostgreSQL migration** — swap SQLite for Postgres for multi-user production deployment
- **Docker Compose** — containerise both services for one-command deployment
- **Test suite** — Jest unit tests for services, Playwright e2e tests for the UI

---

## Slide 20 — Summary

### What Was Built

✅ **Full-stack web application** — React frontend + Express backend  
✅ **Real-time dashboard** — Socket.io WebSocket streaming, 5-second refresh  
✅ **GA4 integration** — live + historical data via Google Analytics Data API  
✅ **Ads management** — CRUD campaigns, ROI tracking, conversion metrics  
✅ **System logging** — structured event log with filters and pagination  
✅ **Zero external dependencies** — SQLite, no database server required  
✅ **Security hardened** — API key auth, Helmet, CORS, parameterised queries  
✅ **Works out of the box** — full demo data seeded, no GA4 account needed  

> **One dashboard. One command. Complete visibility.**

---

## Slide 21 — Q&A

# Questions?

**Repository:** `/traffic-ads-manager`  
**Local URL:** http://localhost:5173  
**API Base:** http://localhost:8000/api  
**Tech Stack:** React 18 · Vite 5 · Express 4 · Socket.io 4 · Prisma 5 · SQLite

---
