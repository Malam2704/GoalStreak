# GoalStreak

Tap a circle when you do a habit. Watch the green squares stack up, like a
GitHub commit streak. Works in any browser on your phone or computer.

## How it works (the whole app in 10 files)

| File | What it does |
| --- | --- |
| `src/App.tsx` | The page: header, list of habits, add box |
| `src/components/HabitCard.tsx` | One habit: the tap circle, 🔥 streak, grid |
| `src/components/StreakGrid.tsx` | The GitHub-style year of squares |
| `src/components/AddHabit.tsx` | Type a habit or tap a quick-add idea |
| `src/lib/useHabits.ts` | Holds your data; every add / tap / delete goes through here |
| `src/lib/storage.ts` | Reads and writes data: Supabase when signed in, the browser when not |
| `src/lib/supabase.ts` | Connects to Supabase and Google sign-in |
| `src/lib/streaks.ts` | Counts current and best streaks |
| `src/lib/dates.ts`, `useToday.ts` | "YYYY-MM-DD" dates in your time zone |
| `supabase/schema.sql` | The database: tables, invite list, access rules (run once in Supabase) |

Stack: **React + TypeScript**, built with **Vite**, data in **Supabase**
(a hosted Postgres database), sign-in with **Google**, hosted on **Vercel**.

## Your data

Two tables in Supabase:

- `habits`: one row per habit (`name`, `color`, `created_at`)
- `check_ins`: one row per day you did a habit (`habit_id`, `date`).
  No row means not done. Tapping the circle again deletes the row.

To look at it: Supabase dashboard → **Table Editor** → `check_ins`, or open the
`habit_log` view, which shows the habit name next to each date.

Each row has a `user_id`, and Row Level Security means a signed-in user can only
ever read or change their own rows.

## Invite-only (who can use it)

GoalStreak is for a small group (family and friends). Only emails in the
`allowed_emails` table can sign up or save anything.

- **Invite someone:** Supabase → **Table Editor** → `allowed_emails` →
  **Insert row** → their Google email in lowercase (add a `note` like "Mom").
  Then send them the app link.
- **Remove someone:** delete their row. They can no longer read or save data.
  To also delete their account and history: **Authentication → Users** →
  delete the user.

Anyone not on the list who tries to sign in sees "That email isn't on the
GoalStreak invite list." The app itself can't read or change the list.

Not signed in (or Supabase not set up)? Data stays in that browser only. The
first time you sign in, it's copied into your account.

## Run it on your computer

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. To try it on your phone on the same Wi-Fi, open the
`Network:` address Vite prints (e.g. `http://192.168.1.20:5173`). Sign-in only
works there if that address is in Supabase's redirect list (step 3 below).

## Connect Supabase (one time)

1. **Reactivate the project.** Free Supabase projects pause after a week of no
   use. Go to https://supabase.com/dashboard, open the project, click
   **Restore**. (If you have no project, click **New project**.)
2. **Create the tables.** **SQL Editor → New query**, paste all of
   `supabase/schema.sql`, click **Run**. It's safe to run again.
3. **URLs.** **Authentication → URL Configuration**: set **Site URL** to your
   Vercel URL (or `http://localhost:5173` for now), and add
   `http://localhost:5173/**` and `https://YOUR-APP.vercel.app/**` to
   **Redirect URLs**.
4. **Google sign-in.** In https://console.cloud.google.com/auth create a *Web*
   OAuth client. Add the callback URL shown in **Supabase → Authentication →
   Providers → Google** (`https://YOUR_REF.supabase.co/auth/v1/callback`) as an
   authorized redirect URI. Paste Google's client ID and secret into that
   Supabase page and enable it.
5. **Keys.** Copy `.env.example` to `.env.local` and fill in the values from
   **Project Settings → API** (Project URL and the *publishable*/anon key).
   Never use the secret / service-role key here. Restart `npm run dev`.

## Put it on your phone (deploy)

1. Push this repo to GitHub, then import it at https://vercel.com/new.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under the Vercel
   project's **Environment Variables**, then deploy.
3. Add the Vercel URL to Supabase (step 3 above).
4. On your phone, open the URL → Share → **Add to Home Screen**. It opens like
   an app, with its own icon.

## Checks

```bash
npm run lint && npm run build
```
