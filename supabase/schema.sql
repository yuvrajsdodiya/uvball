create table if not exists public.data_snapshots (
  kind text primary key check (kind in ('fixtures','standings','top_scorers','top_assists')),
  payload jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.sync_runs (
  id bigint generated always as identity primary key,
  provider text not null,
  resource text not null,
  status text not null check (status in ('success','failed','skipped')),
  records_count integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

-- Raw snapshots are server-only. Do not expose the service-role key in Next.js.
alter table public.data_snapshots enable row level security;
alter table public.sync_runs enable row level security;
