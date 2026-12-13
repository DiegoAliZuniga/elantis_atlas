-- Migration for profile photos. Image data is stored only in the private Supabase project.
begin;
create table public.atlas_avatars (
 profile text primary key check(profile in ('diego','brisa')),
 image_base64 text not null check(length(image_base64) between 100 and 150000)
);
alter table public.atlas_avatars enable row level security;
revoke all on public.atlas_avatars from public,anon,authenticated;
grant select(profile,image_base64) on public.atlas_avatars to authenticated;
create policy atlas_avatars_members_only on public.atlas_avatars for select to authenticated using (
 exists(select 1 from public.atlas_members m where m.user_id=(select auth.uid()))
);
commit;
