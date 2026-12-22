begin;
create table public.ledgers(
 owner uuid primary key default auth.uid() references auth.users on delete cascade,
 revision integer not null default 0,
 data jsonb not null check(jsonb_typeof(data)='object')
);
alter table public.ledgers enable row level security;
revoke all on public.ledgers from public,anon,authenticated;
grant select,insert,update on public.ledgers to authenticated;
create policy private_ledger on public.ledgers for all to authenticated
using (owner=(select auth.uid())) with check(owner=(select auth.uid()));
commit;
