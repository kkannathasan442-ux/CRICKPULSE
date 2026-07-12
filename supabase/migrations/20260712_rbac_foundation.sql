-- 20260712_rbac_foundation.sql – RBAC foundation migration
-- 1. Create roles table
create table public.roles (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text
);

-- 2. Create user_roles table (many‑to‑many via profiles)
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_id    uuid not null references public.roles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (profile_id, role_id)
);

-- 3. Seed default production roles
insert into public.roles (name, description) values
  ('super_admin', 'Ultimate platform owner'),
  ('admin',       'Admin of the platform'),
  ('scorer',      'Can create & edit live scores'),
  ('viewer',      'Read‑only authenticated user');

-- 4. Migrate existing profile.role values (if any)
-- Assuming profiles table has a column "role" of type text that stored a single role previously
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='role') THEN
    INSERT INTO public.user_roles (profile_id, role_id)
    SELECT p.id, r.id
    FROM public.profiles p
    JOIN public.roles r ON r.name = p.role
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- 5. Helper functions for RBAC
create or replace function public.get_user_roles(user_uuid uuid)
returns text[] language sql stable as $$
  select array_agg(r.name)
  from public.roles r
  join public.user_roles ur on ur.role_id = r.id
  where ur.profile_id = user_uuid;
$$;

create or replace function public.has_role(user_uuid uuid, required_role text)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.roles r
    join public.user_roles ur on ur.role_id = r.id
    where ur.profile_id = user_uuid and r.name = required_role
  );
$$;

create or replace function public.is_super_admin(user_uuid uuid)
returns boolean language sql stable as $$
  select public.has_role(user_uuid, 'super_admin');
$$;

-- 6. Harden RLS policies (example for tournaments – repeat for other tables)
alter table public.tournaments enable row level security;

create policy "admin_can_manage_tournaments"
  on public.tournaments for all
  using (public.has_role(auth.uid(), 'admin') or public.is_super_admin(auth.uid()))
  with check (public.has_role(auth.uid(), 'admin') or public.is_super_admin(auth.uid()));

create policy "public_can_select_tournaments"
  on public.tournaments for select
  using (true);

-- (Repeat similar policies for matches, teams, players, scores, etc.)

-- 7. Verify policies (manual step – run SELECT pg_policy ... after migration)

-- 8. Clean up old permissive policies if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'public.tournaments'::regclass AND polcmd = 'all') THEN
    DROP POLICY IF EXISTS "tournaments_all" ON public.tournaments;
  END IF;
END $$;

CREATE INDEX idx_user_roles_profile_id ON public.user_roles(profile_id);
CREATE INDEX idx_user_roles_role_id ON public.user_roles(role_id);

-- End of migration
