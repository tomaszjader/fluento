-- Store the project URL as fluento_url in Vault before scheduling.
create function fluento_private.dispatch() returns bigint
language sql security definer set search_path='' as $$
 select net.http_post(
 url:=(select decrypted_secret from vault.decrypted_secrets where name='fluento_url')||'/functions/v1/reminders',
 headers:=jsonb_build_object('Content-Type','application/json','x-timer',(select decrypted_secret from vault.decrypted_secrets where name='fluento_timer')),
 body:='{}'::jsonb,timeout_milliseconds:=20000);
$$;
revoke all on function fluento_private.dispatch() from public,anon,authenticated;
select cron.schedule('fluento-reminders','*/5 * * * *',
 'select fluento_private.dispatch() where exists (select from public.fluento_reminders)');
