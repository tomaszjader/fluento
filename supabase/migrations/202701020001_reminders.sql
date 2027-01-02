create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.fluento_reminders(
 user_id uuid references auth.users on delete cascade not null,
 device uuid not null, subscription jsonb not null check(octet_length(subscription::text)<4096),
 zone text not null check(length(zone)<80),
 minute_of_day integer not null check(minute_of_day between 0 and 1439),
 weekdays smallint[] not null check(cardinality(weekdays) between 1 and 7),
 primary key(user_id,device)
);
alter table public.fluento_reminders enable row level security;
revoke all on public.fluento_reminders from public,anon,authenticated;
grant select,insert,update,delete on public.fluento_reminders to authenticated, service_role;
create policy own_devices on public.fluento_reminders for all to authenticated
 using (user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create table fluento_private.sent(user_id uuid,device uuid,day date,
 primary key(user_id,device),foreign key(user_id,device) references public.fluento_reminders on delete cascade);
revoke all on fluento_private.sent from public,anon,authenticated;
select vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'fluento_timer');
create function public.fluento_push_keys(initial jsonb default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare k text;
begin
 perform pg_advisory_xact_lock(724321);
 select decrypted_secret into k from vault.decrypted_secrets where name='fluento_vapid';
 if k is null and initial is not null then
  perform vault.create_secret(initial::text,'fluento_vapid');
  k:=initial::text;
 end if;
 return jsonb_build_object('pair',k::jsonb,'token',(select decrypted_secret from vault.decrypted_secrets where name='fluento_timer'));
end $$;
revoke all on function public.fluento_push_keys(jsonb) from public,anon,authenticated;
grant execute on function public.fluento_push_keys(jsonb) to service_role;
create function public.fluento_due_push() returns table(uid uuid,dev uuid,sub jsonb,localday date,amount bigint)
language sql security definer set search_path='' as $$
 with devices as (
  select r.*,now() at time zone z.name as t from public.fluento_reminders r
  join pg_catalog.pg_timezone_names z on r.zone=z.name
 ), pending as (
  select d.*,(
   select count(*) from public.fluento_progress p
   cross join lateral (values('words'),('cards'),('basics')) groupset(k)
   cross join lateral jsonb_each(case when jsonb_typeof(p.progress->k)='object' then p.progress->k else '{}'::jsonb end) c
   where p.user_id=d.user_id and c.value->>'due'<=to_char(d.t,'YYYY-MM-DD')
   and (k<>'words' or coalesce(p.progress->'paused'->>c.key,'false')<>'true')
  ) as n from devices d where extract(dow from t)::int=any(weekdays)
  and (extract(hour from t)*60+extract(minute from t)-minute_of_day) between 0 and 29
 ), claimed as (
  insert into fluento_private.sent select user_id,device,t::date from pending where n>0
  on conflict(user_id,device) do update set day=excluded.day where fluento_private.sent.day<excluded.day
  returning *
 )
 select p.user_id,p.device,p.subscription,p.t::date,p.n from pending p join claimed c using(user_id,device)
$$;
revoke all on function public.fluento_due_push() from public,anon,authenticated;
grant execute on function public.fluento_due_push() to service_role;
create function public.fluento_retry_push(uid uuid,dev uuid,localday date) returns void
language sql security definer set search_path='' as $$
 delete from fluento_private.sent where user_id=uid and device=dev and day=localday;
$$;
revoke all on function public.fluento_retry_push(uuid,uuid,date) from public,anon,authenticated;
grant execute on function public.fluento_retry_push(uuid,uuid,date) to service_role;
