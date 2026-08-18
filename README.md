# Sports Scores — Inter-House Sports Championship Platform

A complete, production-quality, responsive web application for managing inter-house sports championships at **Ramakrishna Mission Vidyalaya Maruthi College of Physical Education**.

Subtitle: **Ruhan's Work**

---

## 🎨 Visual Identity & Brand Styling
- **Primary Color**: Pantone 7426 C (`#A4123F`, RGB: 164, 18, 63)
- **Secondary Color**: BLACK 90% (`#414042`)
- **Typography**: Google Fonts Open Sans (Modern, Athletic, Institutional, Professional)

---

## 🚀 Key Features

- **4 User Roles**:
  1. **General User**: Public live scores, schedules, verified results, leaderboards, news, archive.
  2. **Team Captain**: House portal, athlete roster CRUD, event registrations, deadline countdown & lock indicator.
  3. **Umpire**: Match creation, sport-specific score control panels, match clock timer, official result submission.
  4. **Main Admin**: Tournament settings, dynamic house configuration (2 to 10+ houses), user management, scoring rules configuration, official result correction engine, deadline overrides, audit logs, CSV/XLSX export suite, news manager, demo data reset tool.

- **23 Official Sports & Events**:
  - Chess, Carrom, Table Tennis, Discus Throw, Throw Ball, Basketball, Badminton, Football 7s, Hammer Throw, Volleyball, 3000m, 5000m, Kabaddi, Shot Put, 100m, Kho-Kho, 200m, 400m, 1500m, 800m, Javelin Throw, Cricket, Powerlifting.

- **Real-Time Live Updates**: Server-Sent Events (SSE) broadcasting instant score changes without page refreshes.
- **Configurable Scoring Engine**: Supports team vs individual point weights and multi-tier tie-breaking rules.
- **Reports & Exports**: CSV and Excel (`.xlsx`) downloads for rosters, schedules, results, house standings, and audit logs.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14+ (App Router, React 18/19, TypeScript)
- **Database & ORM**: Prisma ORM with SQLite (Local) / PostgreSQL (Supabase Cloud ready)
- **Authentication**: JWT Cookie session auth with bcrypt hashing
- **Realtime**: Server-Sent Events (SSE) stream endpoint (`/api/realtime/stream`)
- **Styling**: Tailwind CSS with custom Pantone 7426 C theme
- **Exports**: `xlsx` and `papaparse` libraries

---

## 🔑 Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Main Admin** | `admin@sports.edu` | `admin123` |
| **Captain (House Red)** | `captain.red@sports.edu` | `captain123` |
| **Captain (House Blue)** | `captain.blue@sports.edu` | `captain123` |
| **Captain (House Green)** | `captain.green@sports.edu` | `captain123` |
| **Captain (House Yellow)** | `captain.yellow@sports.edu` | `captain123` |
| **Umpire John** | `umpire.john@sports.edu` | `umpire123` |
| **Umpire Sarah** | `umpire.sarah@sports.edu` | `umpire123` |

---

## 💻 Local Development Setup

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Initialize Database**:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## ☁️ Supabase & Vercel Cloud Migration Guide

When ready to migrate to cloud:
1. Create a PostgreSQL database on **Supabase**.
2. Set `DATABASE_URL` in `.env` to your Supabase PostgreSQL connection string.
3. Run `npx prisma db push` and `npx tsx prisma/seed.ts`.
4. Deploy Next.js repository to **Vercel** with `DATABASE_URL` and `JWT_SECRET` environment variables.
