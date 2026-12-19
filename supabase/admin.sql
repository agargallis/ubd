-- UBD admin: πελατολόγιο, έσοδα, domains, λογαριασμοί, έξοδα, τηλέφωνα, ιδέες.
-- Τρέξε το μία φορά στο Supabase του UBD: Dashboard > SQL Editor > New query > Run.
--
-- Ασφάλεια: κάθε πίνακας έχει RLS. Διαβάζει/γράφει ΜΟΝΟ χρήστης με
--   app_metadata.role = 'ubd_admin'  (το ορίζει μόνο η βάση, όχι ο χρήστης)
--   ΚΑΙ ενεργό 2FA στη συνεδρία (aal2).
-- Κωδικοί και API keys δεν αποθηκεύονται εδώ: μόνο ποιος λογαριασμός, πού, ποιο πλάνο.

create extension if not exists pgcrypto;

create or replace function public.is_ubd_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'ubd_admin'
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;

-- Πελάτες
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business text,
  contact text,
  phone text,
  email text,
  website text,
  logo text,
  status text not null default 'active' check (status in ('lead', 'active', 'paused', 'past')),
  kind text not null default 'client' check (kind in ('client', 'project')),
  started_on date,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.clients add column if not exists logo text;

-- Υπηρεσίες / συνδρομές ανά πελάτη (ό,τι ανανεώνεται ή χρεώνεται)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  title text not null,
  amount numeric(10, 2) not null default 0,
  period text not null default 'yearly' check (period in ('once', 'monthly', 'yearly')),
  next_due date,
  active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

-- Πληρωμές που μπήκαν (έσοδα)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  amount numeric(10, 2) not null,
  paid_on date default current_date,
  description text,
  received boolean not null default true,
  created_at timestamptz not null default now()
);

-- Τηλέφωνα πελατών
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text,
  phone text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- Domains
create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  domain text not null,
  registrar text,
  hosting text,
  expires_on date,
  auto_renew boolean not null default false,
  yearly_cost numeric(10, 2),
  notes text,
  created_at timestamptz not null default now()
);

-- Κρυφά admin paths / σημαντικά links ανά πελάτη
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  label text not null,
  url text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- Λογαριασμοί (Supabase, Resend, Vercel, ...) χωρίς κωδικούς
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  provider text not null,
  login_email text,
  project text,
  plan text,
  url text,
  notes text,
  created_at timestamptz not null default now()
);

-- Έξοδα UBD
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  amount numeric(10, 2) not null,
  spent_on date default current_date,
  period text not null default 'once' check (period in ('once', 'monthly', 'yearly')),
  notes text,
  created_at timestamptz not null default now()
);

-- Χορηγίες (το UBD δίνει, παίρνει προβολή πίσω)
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

-- Τηλέφωνα που θέλω να κάνω
create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  person text not null,
  phone text,
  reason text,
  due_on date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- Ιδέες για νέες υπηρεσίες UBD
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric(10, 2),
  status text not null default 'idea' check (status in ('idea', 'planned', 'live')),
  created_at timestamptz not null default now()
);

-- Για όσους έτρεξαν παλιότερη έκδοση: ημερομηνία προαιρετική σε έσοδα / έξοδα.
alter table public.payments alter column paid_on drop not null;
alter table public.expenses alter column spent_on drop not null;
alter table public.payments add column if not exists received boolean not null default true;
alter table public.domains add column if not exists hosting text;
alter table public.clients add column if not exists kind text not null default 'client' check (kind in ('client', 'project'));

-- RLS: κλείδωμα όλων των πινάκων, πρόσβαση μόνο στον admin με 2FA.
do $$
declare
  t text;
begin
  foreach t in array array['clients', 'contacts', 'services', 'payments', 'domains', 'links', 'accounts', 'expenses', 'calls', 'ideas', 'sponsorships']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on table public.%I from anon', t);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
    execute format('drop policy if exists ubd_admin_all on public.%I', t);
    execute format(
      'create policy ubd_admin_all on public.%I for all to authenticated using (public.is_ubd_admin()) with check (public.is_ubd_admin())',
      t
    );
  end loop;
end
$$;

-- ΜΕΤΑ: δώσε τον ρόλο admin στον λογαριασμό σου (άλλαξε το email και τρέξε μόνο αυτό):
-- update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "ubd_admin"}'::jsonb
--   where email = 'ΤΟ_EMAIL_ΣΟΥ';
