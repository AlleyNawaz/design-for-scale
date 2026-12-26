-- Unapplied Step 37 developer platform schema.
-- Live apply remains blocked until a database and auth provider are configured.

create table if not exists api_tokens (
  id text primary key,
  user_id uuid not null,
  name text not null,
  prefix text not null,
  token_hash text not null unique,
  scopes text[] not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  last_used_at timestamptz
);

create table if not exists webhook_endpoints (
  id text primary key,
  user_id uuid not null,
  url text not null,
  description text not null default '',
  events text[] not null,
  secret_hash text not null,
  secret_prefix text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists webhook_deliveries (
  id text primary key,
  endpoint_id text not null references webhook_endpoints(id) on delete cascade,
  event_id text not null,
  event_type text not null,
  status text not null,
  attempts integer not null default 0,
  last_status_code integer,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists platform_outbox (
  id text primary key,
  user_id uuid not null,
  event_type text not null,
  payload jsonb not null,
  processed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists integration_connections (
  id text primary key,
  user_id uuid not null,
  provider text not null,
  status text not null,
  scopes text[] not null default '{}',
  created_at timestamptz not null default now(),
  disconnected_at timestamptz
);

alter table api_tokens enable row level security;
alter table webhook_endpoints enable row level security;
alter table webhook_deliveries enable row level security;
alter table platform_outbox enable row level security;
alter table integration_connections enable row level security;
