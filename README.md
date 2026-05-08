# Meal Planner — Personal Nutrition Dashboard

A private, personal meal planning and nutrition tracking web app.

## Tech Stack

- **Next.js 15** (App Router, Server Actions)
- **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **Supabase** (PostgreSQL + Auth + RLS)
- **Vercel** (deployment)

---

## Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo>
cd mi-proyecto
npm install
```

### 2. Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Run the SQL Schema

1. In Supabase dashboard → **SQL Editor**
2. Open and run the file `supabase/schema.sql` in its entirety.
3. This creates all tables, enables RLS, adds policies, and sets up triggers.

### 4. Enable Google OAuth

1. In Supabase dashboard → **Authentication → Providers → Google**
2. Enable Google provider.
3. Create a Google OAuth 2.0 app at [console.cloud.google.com](https://console.cloud.google.com):
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. Paste your Google **Client ID** and **Client Secret** into the Supabase Google provider settings.

### 5. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_AUTHORIZED_EMAIL=your-email@gmail.com
```

> `NEXT_PUBLIC_AUTHORIZED_EMAIL` is your Gmail address. Only this email can log in.

### 6. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/auth/login`.

### 7. Deploy to Vercel

1. Push to GitHub.
2. Import in [vercel.com](https://vercel.com).
3. Add the three env variables in Vercel **Settings → Environment Variables**.
4. In Supabase **Authentication → URL Configuration**, add your Vercel URL to:
   - **Site URL**: `https://your-app.vercel.app`
   - **Redirect URLs**: `https://your-app.vercel.app/api/auth/callback`

---

## Project Structure

```
src/
├── app/
│   ├── (app)/                  # Protected routes (sidebar layout)
│   │   ├── dashboard/
│   │   ├── planner/            # Weekly meal grid
│   │   ├── meals/              # Meal database (list + add/edit)
│   │   ├── shopping/           # Shopping lists
│   │   └── nutrition/          # Goals + weekly chart
│   ├── auth/
│   │   ├── login/              # Google OAuth login
│   │   └── unauthorized/
│   └── api/auth/callback/      # Supabase OAuth callback
├── actions/                    # Server Actions (meals, planner, shopping, nutrition, auth)
├── components/
│   ├── ui/                     # shadcn primitives
│   ├── auth/
│   ├── dashboard/
│   ├── layout/                 # Sidebar, header, mobile nav
│   ├── meals/
│   ├── nutrition/
│   ├── planner/
│   └── shopping/
├── lib/
│   └── supabase/               # client.ts, server.ts, middleware.ts
└── types/
    └── database.ts             # All TypeScript interfaces
supabase/
└── schema.sql                  # Full Supabase schema with RLS
```

## Security

- **RLS enabled** on every table — users can only access rows where `user_id = auth.uid()`
- **Email allowlist** enforced in middleware — unauthorized emails are redirected before reaching any page
- **No `service_role` key** anywhere in the frontend or server actions — only the `anon` key is used
- Auth tokens are managed by `@supabase/ssr` via httpOnly cookies
