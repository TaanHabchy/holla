-- Holla MVP schema: profiles, contact hashes, mutual matches, availability status.
-- See /Users/sharbelhabchy/.claude/plans/i-want-to-create-zazzy-candy.md for the design rationale.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  phone_hash text not null unique,
  display_name text,
  photo_url text,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_hashes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  contact_hash text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, contact_hash)
);

create index if not exists contact_hashes_contact_hash_idx
  on public.contact_hashes (contact_hash);

create table if not exists public.matches (
  user_id_a uuid not null references public.profiles (id) on delete cascade,
  user_id_b uuid not null references public.profiles (id) on delete cascade,
  is_mutual boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id_a, user_id_b),
  constraint matches_ordered_pair check (user_id_a < user_id_b)
);

create table if not exists public.availability_status (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  is_available boolean not null default false,
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Read path for the Friend List screen: available, unexpired statuses only.
-- security_invoker keeps this scoped to the querying user's own RLS grants
-- (self + confirmed mutual friends), not the view owner's.
create or replace view public.available_friends
  with (security_invoker = true) as
select user_id, is_available, expires_at, updated_at
from public.availability_status
where is_available = true
  and expires_at > now();

-- Row Level Security -----------------------------------------------------

alter table public.profiles enable row level security;
alter table public.contact_hashes enable row level security;
alter table public.matches enable row level security;
alter table public.availability_status enable row level security;

create or replace function public.is_mutual_friend(other_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.matches m
    where m.is_mutual = true
      and (
        (m.user_id_a = auth.uid() and m.user_id_b = other_user_id) or
        (m.user_id_b = auth.uid() and m.user_id_a = other_user_id)
      )
  );
$$;

-- profiles: self, or a confirmed mutual friend, can read; only self can write.
create policy "profiles_select_self_or_mutual"
  on public.profiles for select
  using (auth.uid() = id or public.is_mutual_friend(id));

create policy "profiles_insert_self"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_self"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- contact_hashes: fully self-scoped. Cross-user reads only ever happen via
-- the sync-contacts Edge Function's service-role connection, which bypasses RLS.
create policy "contact_hashes_all_self"
  on public.contact_hashes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- matches: readable by either party. No insert/update/delete policy for
-- `authenticated` at all -- only the service-role Edge Function can write,
-- so mutuality can never be spoofed client-side.
create policy "matches_select_party"
  on public.matches for select
  using (auth.uid() = user_id_a or auth.uid() = user_id_b);

-- availability_status: self, or a confirmed mutual friend, can read; only
-- self can write (this is the one table the client writes to directly).
create policy "availability_select_self_or_mutual"
  on public.availability_status for select
  using (auth.uid() = user_id or public.is_mutual_friend(user_id));

create policy "availability_insert_self"
  on public.availability_status for insert
  with check (auth.uid() = user_id);

create policy "availability_update_self"
  on public.availability_status for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "availability_delete_self"
  on public.availability_status for delete
  using (auth.uid() = user_id);
