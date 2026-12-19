-- UBD admin: push ειδοποιήσεις για ανανεώσεις και domains.
-- Τρέξε το μία φορά στο Supabase του UBD (SQL Editor), αφού έχεις τρέξει το admin.sql.
-- Μπορεί να ξανατρέξει χωρίς πρόβλημα.
--
-- Πριν το τρέξεις άλλαξε τα δύο ΒΑΛΕ_... παρακάτω:
--   reminders_url   = https://<project-ref>.supabase.co/functions/v1/ubd-reminders
--   internal_secret = το ίδιο με το secret INTERNAL_SECRET της Edge Function

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Μία γραμμή για κάθε συσκευή που ενεργοποίησε τις ειδοποιήσεις
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  device text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

drop policy if exists push_own on public.push_subscriptions;
create policy push_own on public.push_subscriptions
  for all to authenticated
  using (public.is_ubd_admin() and user_id = auth.uid())
  with check (public.is_ubd_admin() and user_id = auth.uid());

-- Ρυθμίσεις που διαβάζει μόνο το cron (κανείς από τον browser)
create table if not exists public.app_secrets (
  key text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

insert into public.app_secrets (key, value) values
  ('reminders_url', 'ΒΑΛΕ_URL'),
  ('internal_secret', 'ΒΑΛΕ_SECRET')
on conflict (key) do update set value = excluded.value;

-- Κάθε πρωί στις 07:00 UTC (09:00 ή 10:00 ώρα Ελλάδας)
select cron.schedule(
  'ubd-reminders',
  '0 7 * * *',
  $$
  select net.http_post(
    url := (select value from public.app_secrets where key = 'reminders_url'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-secret', (select value from public.app_secrets where key = 'internal_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
