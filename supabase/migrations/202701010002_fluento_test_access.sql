-- Populate this allowlist separately in the SQL editor, never in source control.
create schema fluento_private;
revoke all on schema fluento_private from public, anon, authenticated;
create table fluento_private.testers (email text primary key);
alter table fluento_private.testers enable row level security;
revoke all on fluento_private.testers from public, anon, authenticated;
create function fluento_private.check_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from fluento_private.testers where email=lower(new.email)) then
    raise exception 'Sign-up is limited to testers';
  end if;
  return new;
end;
$$;
revoke all on function fluento_private.check_signup() from public, anon, authenticated;
create trigger fluento_test_access before insert on auth.users
for each row execute function fluento_private.check_signup();
