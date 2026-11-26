-- CompareX One: profiles, shortlist packages, mobile drafts, consent, referrals.
-- Application status is only what CompareX itself records (draft, cancelled).
-- Commission stays not_agreed until a written provider agreement exists.

create table if not exists profiles (
  user_id text primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  date_of_birth text not null,
  university text not null default '',
  address_line text not null,
  postal_code text not null,
  city text not null,
  updated_at timestamptz not null default now()
);

create table if not exists packages (
  id text primary key,
  user_id text not null,
  name text not null,
  city text not null,
  offer_ids text not null,
  created_at timestamptz not null default now()
);

create index if not exists packages_user_idx on packages (user_id, created_at desc);

create table if not exists mobile_drafts (
  id text primary key,
  user_id text not null,
  offer_id text not null,
  provider_id text not null,
  offer_name text not null,
  provider_name text not null,
  monthly_label text not null,
  official_url text not null,
  status text not null check (status in ('draft', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mobile_drafts_user_idx on mobile_drafts (user_id, updated_at desc);

create table if not exists consent_records (
  id text primary key,
  user_id text not null,
  draft_id text,
  purpose text not null,
  granted boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists consent_user_idx on consent_records (user_id, created_at desc);

create table if not exists referral_events (
  id text primary key,
  user_id text not null,
  draft_id text,
  offer_id text not null,
  provider_id text not null,
  event_type text not null check (event_type in ('draft_saved', 'external_handoff', 'draft_cancelled', 'package_saved')),
  created_at timestamptz not null default now()
);

create index if not exists referral_user_idx on referral_events (user_id, created_at desc);

create table if not exists commission_records (
  id text primary key,
  user_id text not null,
  draft_id text not null,
  provider_id text not null,
  offer_id text not null,
  referral_ref text not null,
  application_status text not null check (application_status in ('draft', 'cancelled')),
  commission_status text not null default 'not_agreed' check (commission_status in ('not_agreed')),
  note text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists commission_user_idx on commission_records (user_id, created_at desc);
