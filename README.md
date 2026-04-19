# JoRide - Jordan Ride-Sharing System
## نظام رحلات مشتركة بين إربد وعمان

---

## Project Structure

```
a23/
├── frontend/       # Next.js 14 + Tailwind CSS (RTL Arabic)
│   └── src/
│       ├── app/            # Pages (Next.js App Router)
│       │   ├── page.tsx            # Homepage (Passenger)
│       │   ├── trips/[id]/page.tsx # Trip details + booking
│       │   ├── request/page.tsx    # Create ride request
│       │   └── driver/page.tsx     # Driver dashboard
│       ├── components/
│       │   ├── Navbar.tsx          # Navigation with role switching
│       │   ├── TripCard.tsx        # Available trip cards
│       │   ├── RequestCard.tsx     # Ride request cards
│       │   ├── MockMap.tsx         # Canvas map (no API key needed)
│       │   └── RouteTimeline.tsx   # ETA timeline per passenger
│       ├── lib/
│       │   ├── api.ts              # Axios API client
│       │   ├── mockData.ts         # Realistic Jordanian mock data
│       │   └── utils.ts            # Helpers (formatTime, haversine...)
│       └── types/index.ts          # TypeScript types
│
└── backend/        # NestJS + Prisma + SQLite
    ├── prisma/
    │   ├── schema.prisma   # Database schema
    │   └── seed.ts         # Seed with mock data
    └── src/
        ├── route/
        │   └── route-planning.service.ts  ⭐ CORE LOGIC
        ├── trips/      # GET /api/trips, POST /api/trips/:id/book
        ├── requests/   # POST /api/requests, POST /api/requests/:id/accept
        ├── bookings/   # GET /api/bookings/...
        └── users/      # GET /api/users, POST /api/users/login
```

---

## Quick Start

### 1. Install & Run Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### 2. Install & Run Backend (NestJS)

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run start:dev
# Runs on http://localhost:3001/api
```

---

## Route Planning Algorithm

The **RoutePlanningService** (`backend/src/route/route-planning.service.ts`) is the core of the system.

### How It Works

1. **Input**: Driver start `(lat, lng)`, list of passenger pickups, departure time
2. **Algorithm**: Greedy Nearest Neighbor
   - Find the closest unvisited passenger from current position
   - Travel there → calculate ETA using Haversine distance / 40 km/h
   - Set position to that passenger's location
   - Repeat until all passengers are assigned
3. **Output**: Ordered stops with unique pickup times per passenger

### Example Output

```
Driver starts at Irbid Center at 08:00
│
├─ Stop 1: علي المحمود      → 07:54  (2.3 km, 3 min)
├─ Stop 2: فاطمة الخطيب    → 07:59  (3.1 km, 5 min)
├─ Stop 3: سامي العبدالله  → 08:05  (4.0 km, 6 min)
└─ Stop 4: نور الرشيد       → 08:11  (4.8 km, 6 min)
```

### Upgrade Path
Replace Haversine with **Google Distance Matrix API** in `route-planning.service.ts` - the interface is already designed for this.

---

## API Reference

### Trips
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/trips?origin=إربد&dest=عمان | List available trips |
| GET | /api/trips/:id | Trip details with route |
| POST | /api/trips/:id/book | Book a seat (triggers ETA recalculation) |

### Requests
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/requests?status=PENDING | List ride requests |
| POST | /api/requests | Create new request |
| POST | /api/requests/:id/accept | Driver accepts → creates trip + ETAs |
| POST | /api/requests/:id/reject | Driver rejects |

### Route Planning
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/route/calculate | Calculate optimal route + ETAs |

---

## User Flows

### Passenger Flow
1. Open homepage → See trips (Irbid → Amman or Amman → Irbid)
2. Click "احجز الآن" → Trip details page
3. Select seats → Pick pickup location on map → Pick dropoff → Confirm
4. OR: Click "طلب رحلة" → Fill form → Pick locations → Submit request

### Driver Flow
1. Go to `/driver` → See pending ride requests
2. Review each request (passenger, pickup, dropoff, time, seats)
3. Click "قبول" → System calculates optimal route + staggered ETAs
4. Go to "المسار والتوقيتات" tab → See the full route on map with ETAs per passenger

---

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Cairo (Arabic font)
- **Backend**: NestJS, Prisma ORM, SQLite (→ PostgreSQL ready)
- **Maps**: Canvas-based mock map (→ Google Maps ready when API key available)
- **Algorithm**: Greedy Nearest Neighbor with Haversine distance
