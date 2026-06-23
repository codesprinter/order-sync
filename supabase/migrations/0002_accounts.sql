create table if not exists public.accounts (
  id bigserial primary key,
  salesforce_id varchar(18) unique not null,
  external_key varchar(30) unique not null,
  name text,
  phone text,
  email text,
  billing_address text,
  billing_city text,
  billing_country text,
  created_date timestamptz,
  last_modified_date timestamptz
);

create index if not exists accounts_salesforce_id_idx
  on public.accounts (salesforce_id);

create index if not exists accounts_external_key_idx
  on public.accounts (external_key);

alter table public.accounts enable row level security;

create policy "service role manages accounts"
  on public.accounts
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
