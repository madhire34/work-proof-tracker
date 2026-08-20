# WorkProof

WorkProof is a full-stack productivity tracker for turning daily study into visible, reviewable evidence. It gives each day a 17-hour proof grid, tracks a long-term streak, and organizes work across DSA, development, and AI/ML goals.

## Why I Built It

Most productivity apps record intentions. WorkProof records completed work. Each hour can include a screenshot or PDF, a domain category, and notes, creating a durable history of what was actually done.

## Product Highlights

- 17-slot daily proof grid with upload and replacement support
- Domain goals: DSA (3 hours), Development (4 hours), and AI/ML (10 hours)
- Current streak, longest streak, completed days, and total hours
- Milestones for streak, day, and total-hour achievements
- History view for reviewing previous study sessions
- Secure registration and login with bcrypt password hashing and JWT cookies
- Private proof-file storage with short-lived signed URLs
- Responsive dark dashboard built for frequent daily use

## Technical Highlights

- Next.js App Router and TypeScript
- Prisma ORM with PostgreSQL on Supabase
- Supabase Storage for private screenshot and PDF uploads
- REST-style Next.js route handlers for authentication, logs, history, streaks, and uploads
- Server-side authorization on protected dashboard and API routes
- Vercel deployment with an explicit Prisma Client generation step
- File validation for MIME type and 10 MB upload limits

## Architecture

```text
Browser
	|-- Next.js pages and dashboard components
	|-- Authenticated API requests
	v
Next.js route handlers
	|-- JWT session validation
	|-- Prisma data access
	|-- Supabase Storage upload and signed URL generation
	v
Supabase PostgreSQL + private Storage bucket
```

## Running Locally

### Requirements

- Node.js 18 or newer
- A Supabase project with PostgreSQL and a private `proof-uploads` bucket

### Install

```bash
npm install
```

### Configure environment variables

Create `.env` in the project root. Keep this file private.

```env
DATABASE_URL="your-supabase-transaction-pooler-url"
DIRECT_URL="your-supabase-session-pooler-url"
JWT_SECRET="a-long-random-secret"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-server-only-secret-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

The service-role key is used only by server-side code and must never be exposed to the browser or committed to Git.

### Initialize and run

```bash
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma Client and build for production |
| `npm run start` | Start the production server |
| `npm run db:push` | Apply the Prisma schema to the database |
| `npm run db:seed` | Seed milestone definitions |
| `npm run setup` | Push the schema and seed milestones |

## Deployment

The project is designed for Vercel with Supabase as the persistent database and file store. Add the environment variables above to the Vercel project before deploying. The build command runs `prisma generate && next build` so the generated Prisma Client stays current in Vercel's cached build environment.

## Project Structure

```text
src/app/                 Pages, layouts, and API route handlers
src/components/          Dashboard, progress, upload, and navigation UI
src/lib/auth.ts          JWT session and password helpers
src/lib/prisma.ts        Prisma client configuration
src/lib/streak.ts        Streak and milestone business logic
src/lib/supabase.ts      Private Storage and signed URL helpers
prisma/schema.prisma     PostgreSQL data model
prisma/seed.ts           Milestone seed data
```

## Future Improvements

- User-configurable domain goals
- Timezone-aware streak boundaries
- Weekly analytics and domain balance reports
- Automated tests for auth, upload, and streak workflows
- Optimized image previews and upload progress feedback

Built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Supabase Storage, and Vercel.
