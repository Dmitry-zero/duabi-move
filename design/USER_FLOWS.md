# Dubai Move — User Flows & Screen Specifications

## Product Overview

**Dubai Move** — on-demand moving & logistics platform for Dubai.
Target: Expats (primary), locals (secondary). English-first UI.

---

## 1. Customer App (Mobile — iOS + Android)

### 1.1 Onboarding Flow

```
Splash → Welcome (3 slides) → Sign Up / Log In → Home
```

| Screen | Description | Key Elements |
|--------|-------------|-------------|
| **Splash** | Logo + tagline, 2s auto-dismiss | Brand logo, "Moving made easy" |
| **Welcome Slides** | 3 value props, skip button | 1) Book in 60 sec 2) Pro movers 3) Real-time tracking |
| **Sign Up** | Phone/email + OTP | Phone input (+971 default), OTP field, Google/Apple sign-in |
| **Log In** | Returning users | Phone + OTP, biometric option |

### 1.2 Booking Flow (Core)

```
Home → Pickup → Dropoff → Schedule → Inventory → Extras → Summary → Payment → Confirmation
```

| # | Screen | Description | Key Elements |
|---|--------|-------------|-------------|
| 1 | **Home** | Map + "Where are you moving from?" | Search bar, map, recent addresses, saved places |
| 2 | **Pickup Address** | Address input + details | Google Places autocomplete, apartment/villa, floor, elevator Y/N, parking info |
| 3 | **Dropoff Address** | Same as pickup | Same fields + "Add stop" option |
| 4 | **Schedule** | When to move | "Today" / "Schedule" toggle, date picker, time slots (Morning 8-12, Afternoon 12-5, Evening 5-9) |
| 5 | **Inventory** | What are you moving | Quick select: Studio / 1BR / 2BR / 3BR / 4BR+ / Custom. Each preset shows estimated items. Custom = manual item list |
| 6 | **Extras** | Add-on services | Checkboxes: Packing service, Furniture disassembly/assembly, Extra helpers (1-4), Packing materials, Storage (temp) |
| 7 | **Vehicle Selection** | Choose truck size | Based on inventory: Pickup truck (small), 3-ton truck, 7-ton truck, 10-ton truck. Shows price per vehicle |
| 8 | **Summary** | Order review | All details, itemized pricing, promo code input |
| 9 | **Payment** | Pay | Apple Pay, Credit/Debit card, Cash. Save card option |
| 10 | **Confirmation** | Booking confirmed | Order #, driver assignment ETA, "Track" CTA, share with someone |

### 1.3 Tracking Flow

```
Confirmation → Waiting → Driver Assigned → En Route to Pickup → Loading → En Route to Dropoff → Unloading → Complete
```

| Status | Screen Elements |
|--------|----------------|
| **Waiting** | Animated search, estimated assignment time |
| **Driver Assigned** | Driver photo, name, rating, truck plate, call/chat buttons |
| **En Route to Pickup** | Live map, ETA, driver location dot |
| **At Pickup / Loading** | Status badge, timer, "Report Issue" |
| **En Route to Dropoff** | Live map, ETA to destination |
| **Unloading** | Status badge, timer |
| **Complete** | "Rate your move" prompt |

### 1.4 Rating Flow

```
Complete → Star Rating → Tags → Comment → Tip → Submit
```

| Element | Details |
|---------|---------|
| **Stars** | 1-5, required |
| **Quick Tags** | "On time", "Careful handling", "Friendly", "Fast", "Professional" |
| **Comment** | Optional text |
| **Tip** | Suggested: 10/20/50 AED, custom |

### 1.5 Profile & Settings

| Screen | Elements |
|--------|----------|
| **Profile** | Name, phone, email, profile photo |
| **My Addresses** | Saved places (home, work, custom) |
| **Order History** | Past bookings, re-order, receipt |
| **Payment Methods** | Saved cards, Apple Pay |
| **Notifications** | Push preferences |
| **Support** | Chat, FAQ, call |
| **Language** | EN (v1), AR (v2) |

### 1.6 Navigation Structure (Bottom Tabs)

```
[ Home ]  [ My Bookings ]  [ Activity ]  [ Profile ]
```

---

## 2. Admin CRM (Web Dashboard)

### 2.1 Auth Flow

```
Login → 2FA → Dashboard
```

Roles: Super Admin, Operations Manager, Customer Service Agent

### 2.2 Dashboard (Home)

| Widget | Data |
|--------|------|
| **Today's Orders** | Count, status breakdown (pending/active/completed) |
| **Revenue** | Today / This week / This month |
| **Active Drivers** | Online count, map view |
| **Alerts** | Unassigned orders, customer complaints, driver issues |

### 2.3 Orders Management

```
Orders List → Order Detail → Assign Driver → Track → Complete/Cancel
```

| View | Elements |
|------|----------|
| **List** | Table: Order #, customer, from→to, date, status, driver, amount. Filters: status, date range, driver |
| **Detail** | Full order info, timeline, customer info, driver info, payment, notes |
| **Actions** | Assign driver, reassign, cancel, refund, add note |

### 2.4 Customer Management

| View | Elements |
|------|----------|
| **List** | Name, phone, email, total orders, total spent, last order, status |
| **Detail** | Profile, order history, notes, communication log, block/flag |

### 2.5 Driver / Partner Management

| View | Elements |
|------|----------|
| **List** | Name, phone, vehicle, status (online/offline), rating, total trips |
| **Detail** | Profile, documents, vehicle info, trip history, earnings, rating breakdown |
| **Onboarding** | Add driver, document upload, verification workflow |

### 2.6 Customer Service

| View | Elements |
|------|----------|
| **Inbox** | All tickets/chats, priority, status |
| **Ticket Detail** | Customer info, order context, conversation thread, internal notes |
| **Quick Actions** | Refund, reassign driver, escalate, template responses |

### 2.7 Pricing & Promotions

| View | Elements |
|------|----------|
| **Base Rates** | Per vehicle type, per km, per floor, time multipliers |
| **Extras Pricing** | Packing, assembly, helpers per hour |
| **Promo Codes** | Create/manage codes: % or fixed, usage limits, expiry |
| **Surge** | Time-based multipliers (weekends, month-end) |

### 2.8 Reports & Analytics

| Report | Metrics |
|--------|---------|
| **Revenue** | Daily/weekly/monthly, by service type |
| **Orders** | Volume trends, completion rate, cancellation rate |
| **Customers** | New vs returning, LTV, churn |
| **Drivers** | Utilization, ratings, earnings |
| **Operations** | Avg response time, avg trip time, popular routes |

### 2.9 Settings

| Section | Elements |
|---------|----------|
| **Team** | Users, roles, permissions |
| **Notifications** | Email/SMS templates, triggers |
| **Service Areas** | Geofence setup (Dubai zones) |
| **Business Hours** | Operating hours, holiday schedule |
| **Integrations** | Payment gateway, SMS provider, maps API |

---

## 3. Driver App (Phase 2)

### 3.1 Core Flow

```
Login → Go Online → New Order Alert → Accept/Decline → Navigate to Pickup → Arrive → Load → Navigate to Dropoff → Unload → Complete
```

### 3.2 Key Screens

| Screen | Elements |
|--------|----------|
| **Home** | Online/Offline toggle, earnings today, map |
| **Order Alert** | Popup: pickup/dropoff, items, estimate, timer to accept |
| **Active Order** | Navigation, customer contact, order details, status buttons |
| **Earnings** | Daily/weekly summary, trip breakdown |
| **Profile** | Documents, vehicle, ratings |

---

## 4. Data Model (Key Entities)

```
User (customer)
├── id, name, phone, email, avatar
├── addresses[]
├── payment_methods[]
└── orders[]

Order
├── id, status, created_at
├── customer_id
├── driver_id
├── pickup_address, dropoff_address
├── scheduled_at, time_slot
├── inventory_type (studio/1br/2br/3br/custom)
├── inventory_items[]
├── extras (packing, assembly, helpers_count)
├── vehicle_type
├── price_breakdown
├── payment_method, payment_status
├── tracking_events[]
└── rating, tip

Driver
├── id, name, phone, avatar
├── vehicle (type, plate, photos)
├── documents (license, insurance, trade_license)
├── status (online/offline/busy)
├── rating
└── earnings[]

Vehicle Type
├── id, name (pickup/3ton/7ton/10ton)
├── capacity_cbm
├── base_price
└── price_per_km

Pricing
├── base_rates per vehicle
├── per_floor_charge
├── helper_per_hour
├── packing_per_room
├── assembly_per_item
└── surge_multipliers[]
```

---

## 5. Design Tokens

### Colors (Dubai/Premium feel)
- **Primary**: #1B4B7D (Deep Blue — trust, professionalism)
- **Secondary**: #F5A623 (Gold/Amber — Dubai, premium)
- **Success**: #27AE60
- **Error**: #E74C3C
- **Background**: #F8F9FA
- **Surface**: #FFFFFF
- **Text Primary**: #1A1A2E
- **Text Secondary**: #6C757D

### Typography
- **Headings**: SF Pro Display / Inter (bold)
- **Body**: SF Pro Text / Inter (regular)
- **Sizes**: 12/14/16/18/24/32

### Spacing
- Base unit: 4px
- Padding: 16px (cards), 20px (screen)
- Radius: 12px (cards), 8px (buttons), 24px (chips)

### Shadows
- Card: 0 2px 8px rgba(0,0,0,0.08)
- Modal: 0 8px 32px rgba(0,0,0,0.12)
