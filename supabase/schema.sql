-- PT. Sorong Energi Tbk. — minimal public reviews table
-- Run in Supabase Dashboard > SQL Editor.
-- Visitors can read reviews and submit new reviews without signing in.
-- Public visitors cannot edit or delete submitted reviews.

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null
    check (char_length(trim(name)) between 2 and 100),
  rating smallint not null
    check (rating between 1 and 5),
  comment text not null
    check (char_length(trim(comment)) between 5 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx
  on public.reviews (created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Public can read reviews" on public.reviews;
create policy "Public can read reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Visitors can submit reviews" on public.reviews;
create policy "Visitors can submit reviews"
  on public.reviews
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 100
    and rating between 1 and 5
    and char_length(trim(comment)) between 5 and 2000
  );

grant select, insert on public.reviews to anon, authenticated;

-- Production note:
-- Add CAPTCHA and server-side rate limiting to reduce spam.
-- Never expose the Supabase service_role key in frontend code.
