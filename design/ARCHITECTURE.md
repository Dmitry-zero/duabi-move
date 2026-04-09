# Dubai Move — Technical Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTS                               │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Customer App │  │  Driver App  │  │   Admin CRM      │  │
│  │   (Flutter)  │  │  (Flutter)   │  │ (React+TypeScript)│  │
│  │  iOS+Android │  │  iOS+Android │  │      Web          │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │             │
└─────────┼─────────────────┼────────────────────┼─────────────┘
          │                 │                    │
          ▼                 ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                     API GATEWAY                              │
│              (Node.js + Express + TypeScript)                │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │
│  │   Auth   │  │  Orders  │  │  Drivers │  │  Payments  │ │
│  │  Module  │  │  Module  │  │  Module  │  │   Module   │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │
│  │  Users   │  │ Pricing  │  │ Tracking │  │  Notifications│
│  │  Module  │  │  Module  │  │  Module  │  │   Module   │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   ┌────────────┐ ┌─────────┐ ┌──────────┐
   │ PostgreSQL │ │  Redis  │ │ Firebase │
   │   (Data)   │ │ (Cache  │ │  (Push   │
   │            │ │  + RT)  │ │  Notif.) │
   └────────────┘ └─────────┘ └──────────┘
```

## Tech Stack Details

### Mobile Apps (Flutter)
- **State Management**: Riverpod 2.x
- **Navigation**: GoRouter
- **HTTP Client**: Dio
- **Maps**: google_maps_flutter
- **Storage**: Hive (local cache)
- **Push**: Firebase Cloud Messaging

### Admin CRM (React)
- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **UI Library**: Ant Design (admin-focused, tables, forms)
- **State**: Zustand
- **Data Fetching**: TanStack Query
- **Router**: React Router v6
- **Charts**: Recharts
- **Maps**: @react-google-maps/api
- **WebSocket**: socket.io-client

### Backend (Node.js)
- **Runtime**: Node.js 20+
- **Framework**: Express + TypeScript
- **ORM**: Prisma
- **Auth**: JWT + Refresh tokens
- **Validation**: Zod
- **Real-time**: Socket.io
- **Queue**: BullMQ (Redis-backed)
- **File Upload**: Multer + S3-compatible storage
- **Email**: Nodemailer
- **SMS**: Twilio (UAE support)

### Database Schema (PostgreSQL)

```sql
-- Core tables
users
orders
order_items
order_tracking_events
drivers
vehicles
vehicle_types
addresses
payments
ratings
promo_codes
pricing_rules
support_tickets
notifications
```

### API Structure

```
/api/v1
├── /auth
│   ├── POST /register          (phone + OTP)
│   ├── POST /verify-otp
│   ├── POST /login
│   └── POST /refresh-token
├── /users
│   ├── GET /me
│   ├── PATCH /me
│   └── GET /me/addresses
├── /orders
│   ├── POST /                  (create booking)
│   ├── GET /                   (list orders)
│   ├── GET /:id                (order detail)
│   ├── POST /:id/cancel
│   ├── GET /:id/tracking
│   └── POST /:id/rate
├── /pricing
│   ├── POST /estimate          (get price quote)
│   └── GET /vehicle-types
├── /drivers (admin only)
│   ├── GET /
│   ├── POST /
│   ├── GET /:id
│   ├── PATCH /:id
│   └── POST /:id/assign-order
├── /admin
│   ├── GET /dashboard
│   ├── GET /orders             (with filters)
│   ├── GET /customers
│   ├── GET /reports
│   └── /pricing
│       ├── GET /rules
│       └── PATCH /rules
├── /payments
│   ├── POST /methods
│   ├── GET /methods
│   └── POST /charge
└── /support
    ├── POST /tickets
    ├── GET /tickets
    └── POST /tickets/:id/reply
```

### Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/dubai_move

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=xxx
JWT_REFRESH_SECRET=xxx
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Google Maps
GOOGLE_MAPS_API_KEY=xxx

# Firebase
FIREBASE_PROJECT_ID=xxx
FIREBASE_PRIVATE_KEY=xxx

# Twilio (SMS)
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=xxx

# Payment Gateway
STRIPE_SECRET_KEY=xxx
STRIPE_WEBHOOK_SECRET=xxx

# Storage (S3-compatible)
S3_BUCKET=xxx
S3_REGION=xxx
S3_ACCESS_KEY=xxx
S3_SECRET_KEY=xxx
```

## Deployment (Phase 1)

- **Backend**: Railway / Render / AWS ECS
- **Database**: Supabase PostgreSQL / AWS RDS
- **Redis**: Upstash / AWS ElastiCache
- **Mobile**: App Store + Google Play
- **Admin**: Vercel / Netlify
