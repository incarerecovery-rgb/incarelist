-- InCareList listings: job posts, facilities/businesses for sale, and
-- spaces for lease. Run this ONCE in Supabase > SQL Editor > New query.
--
-- Posting is free for now. Each post runs 30 days and then drops off the
-- site automatically (no scheduled job needed: public pages only show
-- posts whose expires_at is in the future). Owners can renew from
-- /my-listings. Payments can be added later without changing this table.

create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null check (type in ('job', 'sale', 'lease')),
  slug text not null unique,
  title text not null check (char_length(title) between 5 and 120),
  org_name text check (char_length(org_name) <= 120),
  county text not null,
  city text check (char_length(city) <= 80),
  description text not null check (char_length(description) between 20 and 5000),

  -- Jobs
  job_role text,
  employment_type text,
  pay_min numeric check (pay_min >= 0),
  pay_max numeric check (pay_max >= 0),
  pay_unit text check (pay_unit in ('hour', 'day', 'month', 'year')),
  shift text check (char_length(shift) <= 120),

  -- For sale / for lease
  facility_type text,
  capacity integer check (capacity >= 0 and capacity <= 1000),
  asking_price numeric check (asking_price >= 0),
  monthly_rent numeric check (monthly_rent >= 0),
  real_estate_included boolean,
  confidential boolean not null default false,

  -- Public contact the poster chose to show. Messages from the site's
  -- contact form go to the poster's account email, which is never shown.
  contact_name text check (char_length(contact_name) <= 80),
  contact_phone text check (char_length(contact_phone) <= 40),
  apply_url text check (char_length(apply_url) <= 300),

  status text not null default 'active' check (status in ('active', 'removed', 'blocked')),
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_public_idx on listings (type, status, expires_at desc);
create index if not exists listings_county_idx on listings (county);
create index if not exists listings_user_idx on listings (user_id);

create or replace function listings_set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists listings_updated_at on listings;
create trigger listings_updated_at
  before update on listings
  for each row execute function listings_set_updated_at();

alter table listings enable row level security;

-- Anyone can see live posts.
drop policy if exists "public reads live listings" on listings;
create policy "public reads live listings" on listings
  for select using (status = 'active' and expires_at > now());

-- Owners see all of their own posts, including expired and removed ones.
drop policy if exists "owners read own listings" on listings;
create policy "owners read own listings" on listings
  for select to authenticated using (auth.uid() = user_id);

-- Signed-in users can create posts for themselves.
drop policy if exists "owners create listings" on listings;
create policy "owners create listings" on listings
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and status = 'active'
    and expires_at <= now() + interval '31 days'
  );

-- Owners can edit, renew (up to 60 days ahead), or take down their own
-- posts. A post an admin blocked stays blocked: the owner can't revive it.
drop policy if exists "owners update own listings" on listings;
create policy "owners update own listings" on listings
  for update to authenticated
  using (auth.uid() = user_id and status <> 'blocked')
  with check (
    auth.uid() = user_id
    and status in ('active', 'removed')
    and expires_at <= now() + interval '61 days'
  );

-- Admin blocking happens through the server's service role key, which
-- bypasses these policies, so no admin policy is needed here.
