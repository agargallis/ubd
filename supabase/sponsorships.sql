-- Χορηγίες: όταν το UBD δίνει χρήματα ή δουλειά σε κάποιον (π.χ. ομάδα) και παίρνει
-- προβολή πίσω (λογότυπο στις φανέλες κ.λπ.). Τρέξε το μία φορά στο SQL Editor.
create table if not exists public.sponsorships (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  amount numeric(10, 2) not null default 0,
  given_on date default current_date,
  perk text,
  includes_site boolean not null default false,
  active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.sponsorships enable row level security;
alter table public.sponsorships force row level security;
revoke all on table public.sponsorships from anon;
grant select, insert, update, delete on table public.sponsorships to authenticated;
drop policy if exists ubd_admin_all on public.sponsorships;
create policy ubd_admin_all on public.sponsorships for all to authenticated
  using (public.is_ubd_admin()) with check (public.is_ubd_admin());
