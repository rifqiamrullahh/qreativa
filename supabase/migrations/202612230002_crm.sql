-- Existing qr_customers is private under qr_is_admin().
alter table public.qr_customers add column revision integer not null default 1;
create unique index qr_customer_wa on public.qr_customers ((details->>'wa'))
 where coalesce(details->>'wa','') <> '';
create unique index qr_customer_name on public.qr_customers (lower(trim(name)));
