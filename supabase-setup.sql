-- Ejecutar en SQL Editor del proyecto privado de Supabase. No colocar claves secretas en GitHub.
-- Crear antes dos usuarios en Authentication > Users > Add user.
begin;
create table if not exists public.atlas_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 profile text not null unique check (profile in ('diego','brisa'))
);
create table if not exists public.atlas_state (
 user_id uuid primary key references public.atlas_members(user_id) on delete cascade,
 progress smallint not null default -1 check (progress between -1 and 65),
 notes jsonb not null default '{}'::jsonb check (jsonb_typeof(notes)='object' and length(notes::text)<=200000),
 revision bigint not null default 0
);
create table if not exists public.atlas_comments (
 id bigint generated always as identity primary key,
 user_id uuid not null references public.atlas_members(user_id) on delete cascade,
 profile text not null check (profile in ('diego','brisa')),
 chapter smallint not null check (chapter between -1 and 65),
 body text not null check (length(trim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
alter table public.atlas_members enable row level security;
alter table public.atlas_state enable row level security;
alter table public.atlas_comments enable row level security;
revoke all on public.atlas_members,public.atlas_state,public.atlas_comments from anon,authenticated;
grant select on public.atlas_members to authenticated;
grant select on public.atlas_state to authenticated;
grant update(progress,notes) on public.atlas_state to authenticated;
grant select on public.atlas_comments to authenticated;
grant insert(user_id,profile,chapter,body) on public.atlas_comments to authenticated;
grant usage on sequence public.atlas_comments_id_seq to authenticated;
create or replace function public.atlas_revision() returns trigger language plpgsql set search_path = '' as $$
begin new.revision:=old.revision+1; return new; end; $$;
drop trigger if exists atlas_revision_trigger on public.atlas_state;
create trigger atlas_revision_trigger before update on public.atlas_state for each row execute function public.atlas_revision();
create or replace function public.atlas_club_progress() returns table(profile text,progress smallint)
language sql stable security definer set search_path = '' as $$
 select m.profile,s.progress from public.atlas_members m join public.atlas_state s using(user_id)
 where exists (select 1 from public.atlas_members a where a.user_id=auth.uid());
$$;
create or replace function public.atlas_club_cutoff() returns smallint
language sql stable security definer set search_path = '' as $$
 select case when count(*)=2 then min(s.progress) else -1 end::smallint
 from public.atlas_state s where exists (select 1 from public.atlas_members m where m.user_id=auth.uid());
$$;
revoke all on function public.atlas_club_progress(),public.atlas_club_cutoff(),public.atlas_revision() from public,anon,authenticated;
grant execute on function public.atlas_club_progress(),public.atlas_club_cutoff() to authenticated;
drop policy if exists atlas_member_self on public.atlas_members;
create policy atlas_member_self on public.atlas_members for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists atlas_state_self on public.atlas_state;
create policy atlas_state_self on public.atlas_state for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists atlas_state_update on public.atlas_state;
create policy atlas_state_update on public.atlas_state for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists atlas_comments_read on public.atlas_comments;
create policy atlas_comments_read on public.atlas_comments for select to authenticated using (
 exists(select 1 from public.atlas_members m where m.user_id=(select auth.uid())) and chapter<=public.atlas_club_cutoff()
);
drop policy if exists atlas_comments_insert on public.atlas_comments;
create policy atlas_comments_insert on public.atlas_comments for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.atlas_members m where m.user_id=(select auth.uid()) and m.profile=atlas_comments.profile)
 and chapter<=public.atlas_club_cutoff()
);
commit;

-- Ejecutar después, sustituyendo los dos UUID por los User UID de Authentication > Users:
-- insert into public.atlas_members (user_id,profile) values ('UUID-DE-DIEGO','diego'),('UUID-DE-BRISA','brisa');
-- insert into public.atlas_state (user_id) select user_id from public.atlas_members on conflict do nothing;
