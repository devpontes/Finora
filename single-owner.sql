do $$
declare sole uuid;
begin
select id into strict sole from auth.users;
if not exists(select 1 from auth.users where id=sole and email_confirmed_at is not null) then raise exception 'Owner not confirmed';end if;
execute format('create function public.finora_owner() returns boolean language sql stable security invoker set search_path = '''' as %L',format('select auth.uid() = %L::uuid',sole));
end $$;
revoke all on function public.finora_owner() from public,anon;
grant execute on function public.finora_owner() to authenticated;
create policy sole_finora_owner on public.ledgers as restrictive for all to authenticated using ((select public.finora_owner())) with check ((select public.finora_owner()));