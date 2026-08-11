-- ============================================================
-- Imperial Chess World — Tournament Management Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- tournaments
create table if not exists tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  organizer_name text not null,
  contact_number text,
  whatsapp_number text,
  email text,
  start_date date not null,
  end_date date not null,
  start_time time,
  registration_deadline timestamptz,
  entry_fee numeric(10,2) default 0,
  max_participants integer,
  thumbnail_url text,
  banner_url text,
  terms_and_conditions text,
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- tournament_categories
create table if not exists tournament_categories (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments(id) on delete cascade,
  category text check (category in ('Beginner', 'Intermediate', 'Advanced')),
  tournament_link text,
  unique(tournament_id, category)
);

-- tournament_registrations
create table if not exists tournament_registrations (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments(id) on delete cascade,
  category text check (category in ('Beginner', 'Intermediate', 'Advanced')),
  student_name text not null,
  age integer,
  mobile text not null,
  email text not null,
  lichess_id text not null,
  lichess_username text,
  lichess_rating integer,
  registered_at timestamptz default now()
);

-- Indexes
create index if not exists idx_registrations_tournament on tournament_registrations(tournament_id);
create index if not exists idx_categories_tournament on tournament_categories(tournament_id);
create index if not exists idx_tournaments_dates on tournaments(start_date, end_date);
create index if not exists idx_tournaments_published on tournaments(is_published);

-- ── Supabase Storage ─────────────────────────────────────────────────────────
-- Run this in Supabase Dashboard → Storage → New Bucket:
-- Bucket name: tournament-images
-- Public: true
-- Allowed MIME types: image/jpeg, image/png, image/webp
-- Max file size: 5MB

-- ── Row Level Security ────────────────────────────────────────────────────────
-- Enable RLS
alter table tournaments enable row level security;
alter table tournament_categories enable row level security;
alter table tournament_registrations enable row level security;

-- Public: read published tournaments
create policy "Public can view published tournaments"
  on tournaments for select
  using (is_published = true);

-- Public: read categories of published tournaments
create policy "Public can view categories"
  on tournament_categories for select
  using (
    exists (select 1 from tournaments t where t.id = tournament_id and t.is_published = true)
  );

-- Public: insert registrations
create policy "Anyone can register"
  on tournament_registrations for insert
  with check (true);

-- Authenticated (admin): full access
create policy "Admins can do everything on tournaments"
  on tournaments for all
  using (auth.role() = 'authenticated');

create policy "Admins can do everything on categories"
  on tournament_categories for all
  using (auth.role() = 'authenticated');

create policy "Admins can view all registrations"
  on tournament_registrations for select
  using (auth.role() = 'authenticated');

-- ── Verification Helper (RPC) ────────────────────────────────────────────────
-- A secure function to allow users to verify their registration status
-- using their Lichess ID, without exposing their personal information (email, phone, etc.).
create or replace function verify_registration(
  p_tournament_id uuid,
  p_category text,
  p_lichess_id text
)
returns boolean
security definer
language plpgsql
as $$
declare
  v_exists boolean;
begin
  select exists (
    select 1 
    from tournament_registrations 
    where tournament_id = p_tournament_id 
      and category = p_category 
      and lower(lichess_id) = lower(p_lichess_id)
  ) into v_exists;
  
  return v_exists;
end;
$$;

-- ── Registration Helper (RPC) ────────────────────────────────────────────────
-- A secure function to allow users to register for a tournament
-- and handle duplicate checks, bypassing RLS SELECT restrictions.
create or replace function register_to_tournament(
  p_tournament_id uuid,
  p_category text,
  p_student_name text,
  p_age integer,
  p_mobile text,
  p_email text,
  p_lichess_id text,
  p_lichess_username text,
  p_lichess_rating integer
)
returns json
security definer
language plpgsql
as $$
declare
  v_existing_id uuid;
  v_inserted_row json;
begin
  -- Check for duplicate
  select id into v_existing_id
  from tournament_registrations
  where tournament_id = p_tournament_id
    and category = p_category
    and lower(lichess_id) = lower(p_lichess_id);
    
  if v_existing_id is not null then
    raise exception 'You have already registered for this category in this tournament.';
  end if;
  
  -- Insert registration
  insert into tournament_registrations (
    tournament_id,
    category,
    student_name,
    age,
    mobile,
    email,
    lichess_id,
    lichess_username,
    lichess_rating
  ) values (
    p_tournament_id,
    p_category,
    p_student_name,
    p_age,
    p_mobile,
    p_email,
    lower(p_lichess_id),
    p_lichess_username,
    p_lichess_rating
  )
  returning row_to_json(tournament_registrations.*) into v_inserted_row;
  
  return v_inserted_row;
end;
$$;


-- ── Camp Registrations ───────────────────────────────────────────────────────

create table if not exists camp_registrations (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null,
  whatsapp text not null,
  alternate_number text,
  email text not null,
  student_name text not null,
  dob date not null,
  gender text not null,
  age integer,
  level text check (level in ('Rookie', 'Challenger')),
  city text not null,
  chess_experience text,
  preferred_quest text,
  preferred_timing text not null,
  learning_goals text,
  how_heard text,
  device text,
  parent_assistance text,
  info_consent boolean default false,
  comm_consent boolean default false,
  payment_id text,
  registered_at timestamptz default now()
);

-- Enable RLS
alter table camp_registrations enable row level security;

-- Public: insert registrations
create policy "Anyone can register for camp"
  on camp_registrations for insert
  with check (true);

-- Authenticated (admin): full access
create policy "Admins can do everything on camp registrations"
  on camp_registrations for all
  using (auth.role() = 'authenticated');


-- ── Enquiries ────────────────────────────────────────────────────────────────

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  form_type text not null, -- 'Contact Us' or 'Free Trial Booking'
  name text,               -- parent name / contact name
  email text,
  whatsapp text,
  message text,            -- message / goals
  kid_name text,
  age integer,
  level text,
  country text,
  city text,
  timezone text,
  language text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table enquiries enable row level security;

-- Public: insert enquiries
create policy "Anyone can insert enquiries"
  on enquiries for insert
  with check (true);

-- Authenticated (admin): full access
create policy "Admins can do everything on enquiries"
  on enquiries for all
  using (auth.role() = 'authenticated');

