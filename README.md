# PT. Sorong Energi Tbk. — Single Landing Page

Simple React + Vite landing page using the supplied Google Stitch Company Profile design.

## What's included
- One landing page, not multiple routes.
- Original Stitch Company Profile HTML and assets preserved in `public/stitch/`.
- Services content remains part of the Company Profile landing page.
- Customer Reviews section with a visitor review form.
- Only one Supabase table is required: `public.reviews`.
- No login, admin dashboard, CMS, or other database tables.

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

## Connect Supabase
1. Open `supabase/schema.sql`.
2. Paste it into Supabase Dashboard → SQL Editor and run it.
3. Copy the Supabase Project URL and anon/publishable key from Project Settings → API.
4. Put them in `.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```
5. Restart the dev server.

Use only the anon/publishable key in the frontend. Do not use the service_role key.

## Reviews
Visitors do not need to sign in. They can submit a name, a 1–5 star rating, and a comment. The app saves the review to Supabase and immediately adds the successful response to the visible review list. The newest 50 reviews are loaded first.

## Design note
The original Stitch Company Profile export is preserved and used as the landing-page visual source. The review form and review list are implemented as native React components below it. The other two Stitch exports are not used as separate pages, keeping this project to one landing page.
