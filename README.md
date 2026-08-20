# ⚡ WorkProof — Daily Study Tracker

> **17 Hours. Every Day. No Excuses.**

A full-stack web app to track your daily study grind with hourly screenshot uploads, streaks, and milestone badges.

---

## ✨ Features

- 📸 **Hourly Upload Grid** — 17 slots per day, upload a screenshot/PDF for each hour
- 🔥 **Streak Tracking** — current streak, longest streak, total days
- 🏆 **Milestones** — earn badges (3-day streak, 100 hours, 1000 hours, etc.)
- 📅 **History Calendar** — see every day's completion, click for details
- 🏷️ **Categories** — DSA, Full Stack, AI/ML, System Design, DevOps, CS Fundamentals, Projects, Other
- 🌙 **Dark theme** — full dark UI with Tailwind CSS
- 🔒 **Auth** — JWT-based login/register with bcrypt password hashing

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

### 1. Install dependencies

```bash
cd work-proof-tracker
npm install
```

### 2. Set up the database

```bash
npm run setup
```

This runs `prisma db push` (creates SQLite DB) + seeds milestone data.

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — register an account and start grinding!

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login & Register pages
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/     # Protected pages
│   │   ├── dashboard/   # Main 17-hour grid page
│   │   ├── history/     # Calendar view
│   │   └── milestones/  # Badge collection
│   └── api/             # Next.js API routes
│       ├── auth/        # login, register, logout
│       ├── daily-log/   # Get today's log
│       ├── upload/      # POST/DELETE uploads
│       ├── streak/      # Streak stats
│       ├── milestones/  # Milestone data
│       └── history/     # Past logs
├── components/
│   ├── Navbar.tsx
│   ├── HourGrid.tsx     # 17-slot grid
│   ├── UploadModal.tsx  # File upload modal
│   ├── ProgressBar.tsx  # Daily progress bar
│   └── StreakCard.tsx   # Streak stats cards
├── lib/
│   ├── auth.ts          # JWT helpers
│   ├── prisma.ts        # DB client
│   ├── streak.ts        # Streak + milestone logic
│   └── constants.ts     # Categories, milestones list
└── middleware.ts         # Auth routing
```

---

## 🎯 How It Works

1. **Register** → creates your account + initializes streak
2. **Dashboard** → see today's 17-hour grid
3. **Click any hour slot** → upload a screenshot or PDF as proof
4. **Category + Notes** → tag what you studied each hour
5. **Complete all 17** → streak auto-increments, milestones checked
6. **History** → calendar view of all your past sessions
7. **Milestones** → badge collection tracks your progress

---

## 🗄️ Database

Uses **SQLite** via Prisma (file-based, zero config).

```bash
npm run db:studio     # Open Prisma Studio UI
```

---

## 🔧 Environment Variables

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
```

---

## 📜 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:push` | Sync Prisma schema to DB |
| `npm run db:seed` | Seed milestone data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run setup` | db:push + db:seed |

---

Built with **Next.js 14 · TypeScript · Tailwind CSS · Prisma · SQLite · JWT Auth**
