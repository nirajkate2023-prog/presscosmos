-- Press Cosmos database. Safe to run more than once.
-- Every table starts with pc_ so it can share a database with older tables.
-- Only the web server connects to these tables. Row Level Security is on with
-- no policies, so Supabase's public API cannot read or write any of them.

create table if not exists pc_user (
  id text primary key,
  name text not null,
  email text not null unique,
  "emailVerified" boolean not null default false,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  company text,
  website text,
  country text,
  blocked boolean not null default false
);

create table if not exists pc_session (
  id text primary key,
  "expiresAt" timestamptz not null,
  token text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references pc_user(id) on delete cascade
);
create index if not exists pc_session_user on pc_session ("userId");

create table if not exists pc_account (
  id text primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references pc_user(id) on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index if not exists pc_account_user on pc_account ("userId");

create table if not exists pc_verification (
  id text primary key,
  identifier text not null,
  value text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index if not exists pc_verification_identifier on pc_verification (identifier);

create table if not exists pc_rate_limit (
  id text primary key,
  key text not null unique,
  count integer not null,
  "lastRequest" bigint not null
);

create table if not exists pc_releases (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  user_id text references pc_user(id) on delete set null,
  title text not null default '',
  summary text not null default '',
  body text not null default '',
  language text not null default 'en',
  industry text not null default 'technology',
  city text not null default '',
  country text not null default '',
  company text not null default '',
  company_slug text not null default '',
  website text not null default '',
  about text not null default '',
  contact_name text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  image_id uuid,
  image_alt text not null default '',
  plan text not null default 'standard',
  paid boolean not null default false,
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'changes', 'published', 'rejected', 'removed')),
  review_note text not null default '',
  views integer not null default 0,
  submitted_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pc_releases_live on pc_releases (published_at desc) where status = 'published';
create index if not exists pc_releases_user on pc_releases (user_id, updated_at desc);
create index if not exists pc_releases_company on pc_releases (company_slug) where status = 'published';
create index if not exists pc_releases_search on pc_releases
  using gin (to_tsvector('simple', title || ' ' || summary || ' ' || company));

create table if not exists pc_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  author text not null default 'Press Cosmos editorial team',
  image_id uuid,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pc_images (
  id uuid primary key default gen_random_uuid(),
  user_id text references pc_user(id) on delete set null,
  data bytea not null,
  width integer not null,
  height integer not null,
  created_at timestamptz not null default now()
);

create table if not exists pc_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null default '',
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

alter table pc_user enable row level security;
alter table pc_session enable row level security;
alter table pc_account enable row level security;
alter table pc_verification enable row level security;
alter table pc_rate_limit enable row level security;
alter table pc_releases enable row level security;
alter table pc_posts enable row level security;
alter table pc_images enable row level security;
alter table pc_messages enable row level security;
