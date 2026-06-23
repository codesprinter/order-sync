-- Sequence that drives the numeric part of the key
create sequence if not exists public.accounts_external_key_seq
  start with 1
  increment by 1
  no minvalue
  no maxvalue
  cache 1;

-- Helper: produce the next formatted key
create or replace function public.generate_account_external_key()
returns text
language sql
as $$
  select 'ACC-' || lpad(nextval('public.accounts_external_key_seq')::text, 6, '0');
$$;

-- Trigger function: auto-assign key on INSERT (always overrides any supplied value)
create or replace function public.accounts_set_external_key()
returns trigger
language plpgsql
as $$
begin
  new.external_key := public.generate_account_external_key();
  return new;
end;
$$;

-- Trigger function: block any attempt to change the key after creation
create or replace function public.accounts_guard_external_key()
returns trigger
language plpgsql
as $$
begin
  if new.external_key <> old.external_key then
    raise exception 'external_key is immutable and cannot be changed after creation';
  end if;
  return new;
end;
$$;

-- Attach triggers to the accounts table
create trigger accounts_auto_external_key
  before insert on public.accounts
  for each row
  execute function public.accounts_set_external_key();

create trigger accounts_immutable_external_key
  before update on public.accounts
  for each row
  execute function public.accounts_guard_external_key();
