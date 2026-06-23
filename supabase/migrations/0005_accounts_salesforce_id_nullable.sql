-- Web-created accounts have no Salesforce ID until the first sync
alter table public.accounts
  alter column salesforce_id drop not null;
