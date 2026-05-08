# ProjectQuest

ProjectQuest is a mobile-first web app that turns everyday life into safe side quests. Users sign in, set a broad city or area, complete approved quests for XP, and submit their own quest ideas for moderation.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Run `supabase/seed.sql` in the Supabase SQL editor.
5. Copy `.env.example` to `.env.local` and fill in:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
6. Start the app:
   ```bash
   npm run dev
   ```

## Admin Moderation

Set `profiles.is_admin = true` for the moderator user in Supabase. Admin users can approve or reject pending quest submissions at `/moderate`.

## Safety Defaults

V1 uses only broad area text, never precise GPS. Public quests are limited to wellness, exploration, creativity, observation, small errands, and kindness. User-submitted quests remain pending until an admin approves them.
