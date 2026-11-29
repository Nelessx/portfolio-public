# Four projects to add in the Studio

Copy-paste values for `nileshkarn.com.np/studio` → **Project** → *Create new*.

Everything below is drawn from each repository's README, source tree and git
history. Nothing is invented. Two fields need your decision rather than mine and
are marked **CHECK** — I cannot read those off the code.

**True of all four:**

- **Track** → `Development`
- **Show on the site** → on
- **Featured** → off (turn it on for the one or two you want at the top)
- **Results** → leave empty. The field requires a denominator for every number
  ("of 312 recipients, 30 days"), and none of these four has been measured in
  front of real users. An empty Results band is honest; an invented one is the
  exact thing `basis` exists to prevent.

Order values are spaced by ten so you can slot something between them later
without renumbering everything.

---

## 1 — Pharmacy System

| Field | Value |
| --- | --- |
| **Title** | `Pharmacy System — Retail Dispensing and POS` |
| **Slug** | `pharmacy-system` |
| **Short title** | `Pharmacy` |
| **Kind** | `Full-stack` |
| **How this came about** | **CHECK** — `Personal`, unless this was coursework, in which case `Team project`. Solo-authored across 35 commits, Mar–Jul 2026. |
| **Client** | *(blank)* |
| **Role** | `Design and build` |
| **Order** | `10` |
| **GitHub** | `https://github.com/Nelessx/PharmacySystem_ABP-.NET-` |
| **Demo** | *(blank — it needs PostgreSQL and a seeded database, so there is nothing to link)* |

**Description** (the card, 280 max)

```
A pharmacy management system for a retail counter: catalogue, suppliers, purchases, per-batch stock, and a point-of-sale screen that dispenses against the right expiry lot.
```

**What changed because this existed** (Outcome)

```
Stock is tracked per batch and expiry rather than as a single quantity, so the point of sale dispenses the lot that expires first and expiring stock is visible before it has to be written off.
```

**Overview**

```
A layered Domain-Driven Design solution on the ABP Framework (.NET 10) with an Angular 20 front end. Nine modules sit on one domain model, and a StockManager domain service holds the rule everything else depends on: every purchase item increases a batch, every sale item deducts a specific medicine, batch and expiry lot. Access is governed by ABP permissions, and the migrator seeds three working roles — Manager, Pharmacist and Cashier — rather than leaving one admin account to stand in for a real counter.
```

**Features**

```
Medicine catalogue with generic name, unit, barcode, purchase and sale price, and reorder level
Suppliers, customers and categories as master data
Purchases that increase per-batch stock, sales that deduct a specific expiry lot
Point of sale with FEFO batch selection, cart, discount and an 80 mm thermal receipt
Per-lot stock on hand, with low-stock and expiring-stock views
Dashboard: sales and purchase trends, top sellers, stock by category, expiry timeline
Role-based access — Manager, Pharmacist and Cashier, seeded by the migrator
```

**Tech** (tag field — type each one and press Enter)

```
.NET 10
ABP Framework
C#
Angular 20
TypeScript
PostgreSQL
Entity Framework Core
OpenIddict
```

---

## 2 — Nepali Calendar

| Field | Value |
| --- | --- |
| **Title** | `Nepali Calendar — A Bikram Sambat Desktop App` |
| **Slug** | `nepali-calendar` |
| **Short title** | `Calendar` |
| **Kind** | `Desktop app` |
| **How this came about** | `Personal` |
| **Client** | *(blank)* |
| **Role** | `Design and build` |
| **Order** | `20` |
| **GitHub** | `https://github.com/Nelessx/CalanderAppWin` |
| **Demo** | *(blank — the README says the signed installer is not built yet, so there is nothing a visitor can run)* |

**Description**

```
A Bikram Sambat calendar for Windows, with always-on-top desktop widgets so the current BS date is never more than a glance away.
```

**What changed because this existed** (Outcome)

```
The BS date stops being something you look up. Three widget sizes sit on the desktop, remember where you put them, and roll over at midnight on their own.
```

**Overview**

```
A WPF app on .NET 10, built around a converter whose BS-to-AD round trips are verified by tests rather than trusted. The bundled calendar data covers BS 2081–2087, and outside that range the app degrades rather than fails — an out-of-range date is a handled case, not a crash. It lives in the system tray, so closing a widget never loses the app. 48 unit tests cover the converter, the event store, holidays, reminders and both export formats.
```

**Features**

```
Bikram Sambat calendar with verified BS-to-AD conversion, month navigation and keyboard arrows
Three desktop widgets — small, medium and large — that remember their position and refresh at midnight
System tray icon: reopen a widget, open the dashboard, or quit
Events you can create, edit and delete, shown on the dashboard, on calendar dots and on the large widget
Nepali public holidays, listed and marked on the calendar
Reminders for upcoming events
Two-way date converter, live in both directions
Export to iCalendar (.ics) or CSV
English and Nepali throughout, with Nepali numerals
Light and dark themes, and an optional start with Windows
```

**Tech**

```
.NET 10
C#
WPF
XAML
xUnit
```

---

## 3 — We Go Unplanned

| Field | Value |
| --- | --- |
| **Title** | `We Go Unplanned — Link-in-Bio` |
| **Slug** | `we-go-unplanned` |
| **Short title** | `We Go` |
| **Kind** | `Front-end` |
| **How this came about** | **CHECK** — `Client work` if the brand is someone else's, `Personal` if it is yours. |
| **Client** | `We Go Unplanned` *(only if you chose Client work; leave blank otherwise)* |
| **Role** | `Design and build` |
| **Order** | `30` |
| **GitHub** | `https://github.com/Nelessx/We-go-unplanned` |
| **Demo** | `https://we-go-unplanned.vercel.app/` |

**Description**

```
An installable link-in-bio page for a motorcycle-travel brand: one card, four social buttons, and a twilight scene that costs almost nothing to run.
```

**What changed because this existed** (Outcome)

```
Four scattered social profiles get one address, tied to a single entity in structured data so search engines read them as one brand rather than four strangers.
```

**Overview**

```
Next.js 16 with every route prerendered to static HTML. The art direction is a physically-grounded dusk — a cool teal-indigo zenith over a warm sunset afterglow, glowing up through three ranges of mountains drawn in atmospheric perspective — and the constraint was that none of it may cost anything to run. There are no blur filters and no backdrop-filter; all continuous motion is transform and opacity only, so idle repaint stays near zero. Star positions are seeded rather than random, so the server and the browser draw the same sky. It installs to a home screen and works offline after the first visit.
```

**Features**

```
Installable PWA — launches standalone and works offline after the first visit
Composite-only ambient motion: a breathing horizon, a twinkling starfield, a rare shooting star
Deterministic server-rendered star field, so there is no hydration mismatch
One light model lighting every card, chip and the compass emblem from the same scene
Native share sheet on mobile, with copy-link and a toast on desktop
JSON-LD Organization tying every social profile to one entity, plus sitemap, robots and a 1200x630 share card
Full prefers-reduced-motion support — the sky freezes, then drops entirely
```

**Tech**

```
Next.js 16
React 19
TypeScript
Tailwind CSS v4
Framer Motion
PWA
Vercel
```

---

## 4 — Restaurant Management System

| Field | Value |
| --- | --- |
| **Title** | `Restaurant Management System — Orders, Kitchen and Payments` |
| **Slug** | `restaurant-management-system` |
| **Short title** | `Restaurant` |
| **Kind** | `Full-stack` |
| **How this came about** | `Personal` |
| **Client** | *(blank)* |
| **Role** | `Design and build` |
| **Order** | `40` |
| **GitHub** | `https://github.com/Nelessx/Restaurant-Management-System` |
| **Demo** | *(blank — the repo carries deployment guides but no running instance. Add the URL if you stand one up.)* |

**Description**

```
A MERN restaurant system with three roles — diner, chef and admin — where an order placed at the table reaches the kitchen screen without anyone refreshing.
```

**What changed because this existed** (Outcome)

```
The order, the kitchen and the payment are one flow rather than three. A diner pays through eSewa or Khalti, the chef sees the order arrive over a socket, and marking it ready reaches the diner the same way.
```

**Overview**

```
Express and MongoDB behind a React front end built with Vite, with Socket.IO carrying order state in both directions so neither the kitchen nor the diner has to poll. Authentication is JWT with Google OAuth alongside it, and payment goes through Nepal's two common gateways — eSewa and Khalti — rather than a card processor that does not serve the market this is built for.
```

**Features**

```
Three roles with their own dashboards: diner, chef and admin
Real-time order flow over Socket.IO — the kitchen sees new orders, the diner sees them marked ready
eSewa and Khalti payment integration
JWT authentication, with Google OAuth as an alternative sign-in
Menu, order and user management for the admin
Charts on the admin dashboard
```

**Tech**

```
React
Vite
Node.js
Express
MongoDB
Mongoose
Socket.IO
JWT
Tailwind CSS
eSewa
Khalti
```

---

## After you publish

No deploy is needed. Publishing fires the webhook at `/api/revalidate`, which
drops the `project` cache tag, and the new URL renders on demand.

**Cover images are the one thing still missing.** Without one, each card falls
back to generated artwork. A single real screenshot per project is the
highest-value thing to add after this: the POS screen, a widget on the desktop,
the twilight scene, the kitchen view.
