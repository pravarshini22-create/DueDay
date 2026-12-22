# DueDay

A polished personal task and deadline management web application built with **React**, **Vite**, **CSS**, and **Supabase** (Authentication + PostgreSQL with Row Level Security).

## Features

- **Real Authentication (Supabase Auth):** Sign Up, Login, Forgot Password, Password Reset, Logout, and protected dashboard routes.
- **User Profile:** Personalized greeting (`Good morning, [User's Name]!`), editable display name, registered email display, and synced preferences.
- **Strict User Data Isolation (RLS):** Every task and category belongs to the authenticated user's `user_id` and is protected by PostgreSQL Row Level Security policies.
- **Empty Start:** New accounts begin with a clean, empty task list and helpful empty-state prompts (no fake/demo tasks).
- **Complete Task Workspace:** Home Dashboard, All Tasks (search, filter, sort), Upcoming Tasks (Overdue, Today, Tomorrow, This Week, Later), Completed Tasks (with reopen), Monthly Calendar, Color-Coded Categories, and Profile & Settings (Light / Dark / System mode).

## Supabase Setup Instructions

### 1. Create a Supabase Project
1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
2. Wait for the database to finish provisioning.

### 2. Run the Database Schema & RLS Policies
1. In your Supabase Dashboard, open **SQL Editor → New Query**.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and run it.
3. This creates:
   - `public.profiles` (user name, email, and synced preferences)
   - `public.categories` (per-user color-coded categories)
   - `public.tasks` (per-user tasks linked to `auth.users`)
   - Row Level Security (`auth.uid() = user_id`) so users can strictly access only their own records.

### 3. Configure Environment Variables
1. Copy `.env.example` to a new file named `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
2. In your Supabase Dashboard, go to **Project Settings → API** and fill in:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```
   > **Security Note:** Only use the **publishable** key (or legacy `anon` public key) in the browser. Never put the `service_role`/secret key in client code, and never commit `.env` to Git (it is already ignored in `.gitignore`).

### 4. Configure Password Reset Redirect URL
1. In your Supabase Dashboard, open **Authentication → URL Configuration**.
2. Set **Site URL** to your local/production URL (e.g. `http://localhost:5173`).
3. Under **Redirect URLs**, add:
   - `http://localhost:5173/?type=recovery`
   - (and your production URL with `/?type=recovery` when deployed)

### 5. Run the Application
```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). Sign up with a real email address, create tasks, log out, and log back in with a second account to confirm complete user isolation.
