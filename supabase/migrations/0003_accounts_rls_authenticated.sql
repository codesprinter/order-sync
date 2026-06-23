-- Allow authenticated users (logged-in via Supabase Auth) to manage accounts
create policy "authenticated users manage accounts"
  on public.accounts
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
