create table if not exists public.integration_events (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  event_type text not null,
  correlation_id text not null,
  payload jsonb not null,
  processing_status text not null default 'pending',
  error_message text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists integration_events_correlation_id_idx
  on public.integration_events (correlation_id);

create index if not exists integration_events_processing_status_idx
  on public.integration_events (processing_status);

alter table public.integration_events enable row level security;

create policy "service role manages integration events"
  on public.integration_events
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

