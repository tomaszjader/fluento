create or replace function public.fluento_due_push() returns table(uid uuid,dev uuid,sub jsonb,localday date,amount bigint)
language sql security definer set search_path='' as $$
 with devices as (
  select r.*,now() at time zone z.name as t from public.fluento_reminders r
  join pg_catalog.pg_timezone_names z on r.zone=z.name
 ), pending as (
  select d.*,(
   select count(*) from public.fluento_progress p
   cross join lateral (values('words'),('cards'),('basics'),('starters')) groupset(k)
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
