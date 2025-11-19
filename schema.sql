-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ENUMS
create type company_status as enum ('Unclaimed', 'Pending_Audit', 'Accredited', 'Flagged');
create type verification_tier as enum ('Identity', 'Biometric');
create type record_status as enum ('Quarantined', 'Published', 'Admin_Override');
create type dispute_status as enum ('Open', 'Resolved', 'Dismissed');

-- COMPANIES
create table companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  domain text not null unique,
  description text,
  industry text,
  iii_grade int check (iii_grade >= 0 and iii_grade <= 100),
  status company_status default 'Unclaimed',
  verification_tier verification_tier,
  created_at timestamp with time zone default timezone('utc', now()),
  updated_at timestamp with time zone default timezone('utc', now())
);

-- RECORDS
create table records (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id) on delete cascade not null,
  user_id uuid, -- References auth.users(id) if linked
  title text not null,
  body text,
  rating int check (rating >= 0 and rating <= 100),
  is_verified_human boolean default false,
  ai_probability_score float,
  status record_status default 'Quarantined',
  created_at timestamp with time zone default timezone('utc', now())
);

-- DISPUTES
create table disputes (
  id uuid primary key default uuid_generate_v4(),
  record_id uuid references records(id) on delete cascade not null,
  status dispute_status default 'Open',
  admin_notes text,
  created_at timestamp with time zone default timezone('utc', now()),
  updated_at timestamp with time zone default timezone('utc', now())
);

-- ROW LEVEL SECURITY
alter table companies enable row level security;
alter table records enable row level security;
alter table disputes enable row level security;

-- POLICIES

-- Companies: Public read access
create policy "Public can view companies"
  on companies for select
  to public
  using (true);

-- Records: Public can read 'Published' or 'Admin_Override' records
create policy "Public can view published records"
  on records for select
  to public
  using (status in ('Published', 'Admin_Override'));

-- Records: No public INSERT/UPDATE (Implicitly restricted to service_role/admin)

-- Disputes: No public access (Implicitly restricted to service_role/admin)

