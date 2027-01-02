create table public.fluento_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('en','zh','es','ru')),
  revision integer not null default 1 check (revision > 0),
  progress jsonb not null check (
    jsonb_typeof(progress) = 'object' and octet_length(progress::text) <= 1500000
  ),
  primary key (user_id, course)
);

alter table public.fluento_progress enable row level security;
revoke all on public.fluento_progress from public, anon, authenticated;
grant select, insert on public.fluento_progress to authenticated;
grant update (progress, revision) on public.fluento_progress to authenticated;

create policy "Read own courses" on public.fluento_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own courses" on public.fluento_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own courses" on public.fluento_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
