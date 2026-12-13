-- Esquema del club privado (instalación nueva). No volver a ejecutar si ya fue instalado.
-- Configurar los correos de los miembros en la tabla privada y crear usuarios en Authentication > Users > Add user.
-- Las credenciales y correos reales nunca se guardan en GitHub.
begin;
create schema if not exists atlas_private;
revoke all on schema atlas_private from public,anon,authenticated;
grant usage on schema atlas_private to authenticated;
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
revoke all on public.atlas_members,public.atlas_state,public.atlas_comments from public,anon,authenticated;
grant select on public.atlas_members to authenticated;
grant select on public.atlas_state to authenticated;
grant update(progress,notes) on public.atlas_state to authenticated;
grant select on public.atlas_comments to authenticated;
grant insert(user_id,profile,chapter,body) on public.atlas_comments to authenticated;
grant usage on sequence public.atlas_comments_id_seq to authenticated;
create or replace function atlas_private.atlas_revision() returns trigger language plpgsql set search_path = '' as $$
begin new.revision:=old.revision+1; return new; end; $$;
drop trigger if exists atlas_revision_trigger on public.atlas_state;
create trigger atlas_revision_trigger before update on public.atlas_state for each row execute function atlas_private.atlas_revision();
create or replace function atlas_private.atlas_club_progress() returns table(profile text,progress smallint)
language sql stable security definer set search_path = '' as $$
 select m.profile,s.progress from public.atlas_members m join public.atlas_state s using(user_id)
 where exists (select 1 from public.atlas_members a where a.user_id=auth.uid());
$$;
create or replace function atlas_private.atlas_club_cutoff() returns smallint
language sql stable security definer set search_path = '' as $$
 select case when count(*)=2 then min(s.progress) else -1 end::smallint
 from public.atlas_state s where exists (select 1 from public.atlas_members m where m.user_id=auth.uid());
$$;
revoke all on function atlas_private.atlas_club_progress(),atlas_private.atlas_club_cutoff(),atlas_private.atlas_revision() from public,anon,authenticated;
grant execute on function atlas_private.atlas_club_progress(),atlas_private.atlas_club_cutoff() to authenticated;
create or replace function public.atlas_club_progress() returns table(profile text,progress smallint)
language sql stable security invoker set search_path = '' as $$
 select * from atlas_private.atlas_club_progress();
$$;
revoke all on function public.atlas_club_progress() from public,anon,authenticated;
grant execute on function public.atlas_club_progress() to authenticated;
drop policy if exists atlas_member_self on public.atlas_members;
create policy atlas_member_self on public.atlas_members for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists atlas_state_self on public.atlas_state;
create policy atlas_state_self on public.atlas_state for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists atlas_state_update on public.atlas_state;
create policy atlas_state_update on public.atlas_state for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists atlas_comments_read on public.atlas_comments;
create policy atlas_comments_read on public.atlas_comments for select to authenticated using (
 exists(select 1 from public.atlas_members m where m.user_id=(select auth.uid())) and chapter<=atlas_private.atlas_club_cutoff()
);
drop policy if exists atlas_comments_insert on public.atlas_comments;
create policy atlas_comments_insert on public.atlas_comments for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.atlas_members m where m.user_id=(select auth.uid()) and m.profile=atlas_comments.profile)
 and chapter<=atlas_private.atlas_club_cutoff()
);
create table atlas_private.allowed_readers (
 email text primary key check (email=lower(email)),
 profile text not null unique check(profile in ('diego','brisa'))
);
alter table atlas_private.allowed_readers enable row level security;
revoke all on atlas_private.allowed_readers from public,anon,authenticated;
-- Configura los dos correos autorizados únicamente en el SQL Editor privado, nunca en GitHub.
-- INSERT INTO atlas_private.allowed_readers(email, profile) VALUES ('correo-de-diego@example.com','diego'), ('correo-de-brisa@example.com','brisa');
create or replace function atlas_private.link_confirmed_reader() returns trigger
 language plpgsql security definer set search_path = '' as $$
 declare p text;
 begin
   if new.email_confirmed_at is null then return new; end if;
   select a.profile into p from atlas_private.allowed_readers a where a.email=lower(new.email);
   if p is null then return new; end if;
   insert into public.atlas_members(user_id,profile) values(new.id,p) on conflict do nothing;
   if exists(select 1 from public.atlas_members m where m.user_id=new.id and m.profile=p) then
      insert into public.atlas_state(user_id) values(new.id) on conflict do nothing;
   end if;
   return new;
 end; $$;
revoke all on function atlas_private.link_confirmed_reader() from public,anon,authenticated;
create trigger atlas_link_confirmed_reader after insert or update of email,email_confirmed_at on auth.users
 for each row execute function atlas_private.link_confirmed_reader();
-- Link previously confirmed allowed accounts, if any:
insert into public.atlas_members(user_id,profile)
 select u.id,a.profile from auth.users u join atlas_private.allowed_readers a on lower(u.email)=a.email where u.email_confirmed_at is not null
 on conflict do nothing;
insert into public.atlas_state(user_id) select user_id from public.atlas_members on conflict do nothing;
commit;
