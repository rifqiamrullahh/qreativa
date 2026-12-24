create table public.qr_hpp (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and snapshot ?& array['title','lines','d','total','parts'])
);
create index qr_hpp_dates on public.qr_hpp(created_at desc);
alter table public.qr_hpp enable row level security;
revoke all on public.qr_hpp from public, anon, authenticated;
grant select,insert on public.qr_hpp to authenticated;
create policy hpp_read on public.qr_hpp for select to authenticated using ((select public.qr_is_admin()));
create policy hpp_save on public.qr_hpp for insert to authenticated with check ((select public.qr_is_admin()));
