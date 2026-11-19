# WorkProof

WorkProof is a full-stack work journal. Instead of tracking hours, it records what you actually shipped and the skills that work taught you — with optional screenshots or PDFs as proof. Over time it becomes a reviewable trail of real work and named skills.

**Try it:** [work-proof-tracker.vercel.app/demo](https://work-proof-tracker.vercel.app/demo) opens a read-only sample journal with two weeks of entries, a skill map and streak figures — no account needed.

## Why I Built It

Most productivity apps record intentions or time spent. WorkProof records completed work: a short title, what changed, the skills you used or learned, and a proof file when one exists. No hourly quotas, no rounding.

## Product Highlights

- One work entry per accomplishment: title, description, area, skills learned, and optional proof
- Skill map that aggregates every skill named across entries
- Current streak, longest streak, active days, and entries logged this week
- Badges for entry counts, unique skills, streaks, and active days
- Month calendar history with per-day entry counts and search
- Secure registration and login with bcrypt password hashing and JWT cookies
- Private proof-file storage with short-lived signed URLs
- Responsive dark journal interface built for quick daily logging

## Technical Highlights

- Next.js App Router and TypeScript
- Prisma ORM with PostgreSQL on Supabase
- Supabase Storage for private screenshot and PDF uploads
- Route handlers for authentication, entries, history, stats, and badges
- Server-side authorization on protected dashboard and API routes
- Vercel deployment with an explicit Prisma Client generation step
- File validation for MIME type and 4 MB upload limits

## Architecture

```text
Browser
	|-- Next.js pages: journal, history, badges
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
| `npm run db:seed` | Seed badge definitions |
| `npm run setup` | Push the schema and seed badges |

## Deployment

The project is designed for Vercel with Supabase as the persistent database and file store. Add the environment variables above to the Vercel project before deploying. The build command runs `prisma generate && next build` so the generated Prisma Client stays current in Vercel's cached build environment.

## Project Structure

```text
src/app/                 Pages, layouts, and API route handlers
src/components/          Entry card, entry modal, and navigation UI
src/lib/auth.ts          JWT session and password helpers
src/lib/entries.ts       Entry serialization, skills parsing, and validation
src/lib/prisma.ts        Prisma client configuration
src/lib/streak.ts        Streak, stats, and badge business logic
src/lib/supabase.ts      Private Storage and signed URL helpers
prisma/schema.prisma     PostgreSQL data model
prisma/seed.ts           Badge seed data
```

## Future Improvements

- Editable entries and inline attachments
- Timezone-aware streak boundaries
- Weekly analytics and skill growth reports
- Automated tests for auth, entries, and badge workflows
- Optimized image previews and upload progress feedback

Built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Supabase Storage, and Vercel.
