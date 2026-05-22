# Traffic & Ads Manager

A full-stack web application that consolidates website traffic, ad performance, and live user activity into a single dashboard.

## Features

- **Live Dashboard** – Real-time active users, active pages, and recent events streamed via Socket.io
- **Analytics** – GA4-backed page views, sessions, bounce rate, traffic acquisition by source, and daily snapshots stored in PostgreSQL
- **Ads Performance** – Campaign CRUD with ROI, cost vs revenue charts, and aggregate KPIs
- **System Logs** – Filterable activity log with level/category filtering and pagination
- **Dark admin theme** – Minimal CSS-variable-based design, no CSS framework required

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Backend  | Node.js, Express 4, Socket.io 4, Prisma 5, PostgreSQL, Winston |
| Frontend | React 18, Vite 5, React Router 6, Recharts, socket.io-client |
| Auth     | API key via `x-api-key` header |
| Security | helmet, express-validator, Prisma parameterized queries (OWASP) |
| Jobs     | node-cron – daily GA4 snapshot at 01:00 UTC |

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- (Optional) Google Analytics 4 service account

### 1. Environment variables

```bash
cp .env.example server/.env
cp .env.example client/.env   # use VITE_ prefixed vars only
```

Edit `server/.env` and `client/.env` with your values.

### 2. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd client && npm install
```

### 3. Database

```bash
cd server
npm run prisma:migrate   # applies migrations
npm run prisma:seed      # loads sample data
```

### 4. Run (development)

```bash
# Terminal 1 – backend (port 5000)
cd server && npm run dev

# Terminal 2 – frontend (port 5173)
cd client && npm run dev
```

Open http://localhost:5173

## API Overview

All endpoints require `x-api-key: <API_KEY>` header (except `GET /health`).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/analytics/overview` | GA4 aggregate metrics |
| GET | `/api/analytics/pages` | Page-level traffic data |
| GET | `/api/analytics/acquisition` | Traffic by source |
| GET | `/api/analytics/snapshots` | Daily snapshots from DB |
| POST | `/api/analytics/snapshots/sync` | Manually trigger snapshot |
| GET | `/api/ads` | List campaigns |
| GET | `/api/ads/metrics` | Aggregate ad KPIs |
| POST | `/api/ads` | Create campaign |
| PUT | `/api/ads/:id` | Update campaign |
| DELETE | `/api/ads/:id` | Delete campaign |
| GET | `/api/logs` | List system logs |
| POST | `/api/logs` | Create log entry |
| DELETE | `/api/logs/:id` | Delete log entry |

## Socket.io

Connect to the backend URL and emit `subscribe:live` to receive `live:metrics` events every 5 seconds.

```js
import { io } from 'socket.io-client';
const socket = io('http://localhost:5000');
socket.on('connect', () => socket.emit('subscribe:live'));
socket.on('live:metrics', (data) => console.log(data));
// data = { activeUsers, activePages: [{page, activeUsers}], recentEvents: [{type, page, source, timestamp}] }
```
