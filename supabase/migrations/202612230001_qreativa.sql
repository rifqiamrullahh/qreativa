begin;
create table public.qr_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.qr_admins enable row level security;
revoke all on public.qr_admins from public, anon,authenticated;
grant select on public.qr_admins to authenticated;
create policy qr_self on public.qr_admins for select to authenticated using(user_id=auth.uid());
create function public.qr_is_admin() returns boolean stable language sql security invoker set search_path='' as $$
 select exists(select 1 from public.qr_admins where user_id=auth.uid())
$$;
revoke all on function public.qr_is_admin() from public;
grant execute on function public.qr_is_admin() to authenticated;
create table public.qr_content(
 id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('produk','artikel','kategori','situs','faq','galeri','ulasan')),
 slug text not null check(slug ~ '^[a-z0-9-]+$'),status text not null default 'draft' check(status in ('draft','terbit','arsip')),
 rank integer not null default 0,published_at timestamptz not null default now(),data jsonb not null check(jsonb_typeof(data)='object' and coalesce(data->>'title','')<>''),
 unique(kind,slug),check(kind<>'situs' or (slug='utama' and status='terbit' and published_at <= now())));
alter table public.qr_content enable row level security;
revoke all on public.qr_content from public,anon,authenticated;
grant select on public.qr_content to anon,authenticated;
grant insert,update,delete on public.qr_content to authenticated;
create policy qr_live on public.qr_content for select to anon,authenticated using(status='terbit' and published_at<=now());
create policy qr_edit on public.qr_content for all to authenticated using(public.qr_is_admin()) with check(public.qr_is_admin());
create table public.qr_events(id uuid primary key default gen_random_uuid(),name text not null check(name in ('view','wa')),path text not null check(path ~ '^/[a-z0-9/-]{0,180}$'),created_at timestamptz not null default now());
alter table public.qr_events enable row level security;
revoke all on public.qr_events from public,anon,authenticated;
grant insert(name,path) on public.qr_events to anon,authenticated;
grant select on public.qr_events to authenticated;
create policy qr_log on public.qr_events for insert to anon,authenticated with check(true);
create policy qr_stats on public.qr_events for select to authenticated using(public.qr_is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('qr-media','qr-media',true,10485760,array['image/png','image/jpeg','image/webp','application/pdf']);
create policy qr_assets on storage.objects for all to authenticated using(bucket_id='qr-media' and public.qr_is_admin()) with check(bucket_id='qr-media' and public.qr_is_admin());
-- Internal foundation. No customer information is included in public content.
create table public.qr_vendors(id uuid primary key default gen_random_uuid(),name text not null,details jsonb default '{}');
create table public.qr_costs(id uuid primary key default gen_random_uuid(),vendor_id uuid references public.qr_vendors,product_id uuid references public.qr_content on delete set null,unit_cost bigint check(unit_cost>=0),quoted_at timestamptz default now());
create table public.qr_customers(id uuid primary key default gen_random_uuid(),name text not null,details jsonb default '{}',excluded boolean default false);
create table public.qr_deals(id uuid primary key default gen_random_uuid(),customer_id uuid references public.qr_customers,stage text default 'lead',details jsonb default '{}',created_at timestamptz default now());
do $$ declare t text; begin
 foreach t in array array['qr_costs','qr_vendors','qr_customers','qr_deals'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('create policy qr_private on public.%I for all to authenticated using(public.qr_is_admin()) with check(public.qr_is_admin())',t);
 end loop;
end $$;
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('situs','utama','0','2026-12-22T17:00:00Z','terbit','{"title":"QREATIVA","phone":"6281292923132","headline":"Bikin merchandise yang berkesan.","description":"Pilih seminar kit dan hadiah perusahaan sesuai anggaran. Kami bantu dari desain hingga pengiriman ke seluruh Indonesia.","image":"/images/QREATIVA_Premium.webp","pdf":"/Katalog_QREATIVA.pdf","city":"Purwokerto, Indonesia","tagline":"Kreatif untuk Bisnis Bertumbuh."}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('produk','premium','0','2026-12-22T17:00:00Z','terbit','{"title":"Premium","price":100000,"category":"Seminar Kit","occasion":"Perusahaan","description":"Satu set untuk konferensi dan pelatihan perusahaan, dengan desain senada pada tas, botol, dan buku.","items":"Tas jinjing kanvas\nBotol sport stainless 500 ml\nBuku spiral A6\nPulpen logam\nKartu ucapan","image":"/images/QREATIVA_Premium.webp","featured":true,"mode":"Estimasi","qty":100,"photo":"Ilustrasi","type":"Paket"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('produk','raras','1','2026-12-22T17:00:00Z','terbit','{"title":"Raras","price":75000,"category":"Heritage","occasion":"Suvenir","description":"Hadiah untuk pembicara atau tamu acara. Motif pouch mengikuti stok dan akan dikonfirmasi sebelum produksi.","items":"Pouch batik beritsleting ±20,5 × 15 cm\nBuku spiral A5 bersampul motif batik\nPulpen\nKartu ucapan","image":"/images/QREATIVA_Raras.webp","featured":true,"mode":"Estimasi","qty":100,"photo":"Ilustrasi","type":"Paket"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('produk','nurse-kit','2','2026-12-22T17:00:00Z','terbit','{"title":"Nurse Kit","price":85000,"category":"Healthcare","occasion":"Kesehatan","description":"Perlengkapan ringkas untuk peserta workshop dan pelatihan tenaga kesehatan.","items":"Pouch serbaguna 18 × 9 × 7 cm\nBotol sport stainless 500 ml\nBuku spiral A6\nPulpen\nPenjepit kartu identitas tarik","image":"/images/QREATIVA_Nurse_Kit.webp","featured":true,"mode":"Estimasi","qty":100,"photo":"Ilustrasi","type":"Paket"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('produk','essential','3','2026-12-22T17:00:00Z','terbit','{"title":"Essential","price":35000,"category":"Seminar Kit","occasion":"Kampus","description":"Pilihan praktis untuk seminar kampus dan acara komunitas. Tas bisa disablon satu warna pada satu sisi.","items":"Tas spunbond 25 × 35 cm\nBlok catatan A5\nPulpen putih\nStiker acara","image":"/images/QREATIVA_Essential.webp","featured":true,"mode":"Estimasi","qty":100,"photo":"Ilustrasi","type":"Paket"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('artikel','menghitung-anggaran-seminar-kit-untuk-100-peserta','0','2026-12-22T17:00:00Z','terbit','{"title":"Menghitung anggaran seminar kit untuk 100 peserta","category":"Panduan","related":"essential","description":"Bagi anggaran, sisihkan biaya pengiriman, lalu pilih isi yang paling dibutuhkan peserta.","body":"<h2>Mulai dari batas per peserta</h2><p>Dengan anggaran Rp5 juta untuk 100 orang, batas biaya per peserta adalah Rp50.000. Jika Rp500.000 disisihkan untuk pengiriman dan kebutuhan cadangan, tersisa Rp45.000 per paket.</p><h2>Susun prioritas</h2><p>Untuk seminar singkat, cukup sediakan tas, blok catatan dan pulpen. Gunakan sisa anggaran untuk menambah jumlah paket bagi panitia atau memperbesar ukuran tas jika materi dibagikan dalam map.</p><h2>Periksa penawaran</h2><p>Mintalah rincian biaya cetak, kemasan, pajak, dan pengiriman ke lokasi. Bandingkan total untuk jumlah yang sama, lalu pastikan tanggal barang tiba sebelum hari acara.</p>","image":"/images/QREATIVA_Essential.webp","author":"QREATIVA"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('artikel','apa-yang-perlu-masuk-dalam-kit-pelatihan-perawat','1','2026-12-22T17:00:00Z','terbit','{"title":"Apa yang perlu masuk dalam kit pelatihan perawat?","category":"Inspirasi","related":"nurse-kit","description":"Pilih perlengkapan yang bisa dipakai dari meja registrasi sampai sesi praktik.","body":"<h2>Saat registrasi</h2><p>Periksa apakah panitia sudah menyediakan penjepit kartu identitas. Jika sudah, anggarannya bisa dialihkan ke pouch yang lebih besar.</p><h2>Saat praktik</h2><p>Buku A6 mudah dibawa dari satu sesi ke sesi berikutnya. Coba masukkan pulpen, penjepit, dan alat tulis lain ke sampel pouch untuk memastikan ukurannya sesuai.</p><h2>Setelah acara</h2><p>Pilih desain botol yang sederhana agar tetap nyaman dipakai sehari-hari. Konfirmasi posisi logo dan warna sablon pada contoh desain sebelum mencetak seluruh pesanan.</p>","image":"/images/QREATIVA_Nurse_Kit.webp","author":"QREATIVA"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('artikel','memadukan-motif-batik-dengan-identitas-acara','2','2026-12-22T17:00:00Z','terbit','{"title":"Memadukan motif batik dengan identitas acara","category":"Heritage","related":"raras","description":"Gunakan satu motif sebagai penghubung antara pouch, sampul buku, dan kartu ucapan.","body":"<h2>Mulai dari kain yang tersedia</h2><p>Minta foto stok terbaru dan tanyakan berapa buah yang bisa dibuat dengan motif sama. Tentukan sejak awal apakah variasi motif dapat diterima panitia.</p><h2>Pilih warna pengikat</h2><p>Ambil satu warna dari kain untuk tulisan pada buku. Sisakan bidang polos di sekitar logo agar tetap terbaca, terutama jika motifnya padat.</p><h2>Setujui sampel</h2><p>Bandingkan kain dan hasil cetak sampul di bawah cahaya yang sama. Gunakan motif yang berizin untuk dicetak ulang dan sepakati alternatif jika stok berubah.</p>","image":"/images/QREATIVA_Raras.webp","author":"QREATIVA"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('faq','faq-0','0','2026-12-22T17:00:00Z','terbit','{"title":"Berapa minimal pemesanan?","description":"Jumlah minimum mengikuti produk dan metode cetak. Harga contoh memakai pesanan 100 paket sejenis. Kirim jumlah kebutuhan untuk mendapatkan penawaran."}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('faq','faq-1','1','2026-12-22T17:00:00Z','terbit','{"title":"Bisa menyesuaikan isi dan logo?","description":"Bisa. Beri tahu kami produk wajib, anggaran dan identitas acara. Kami siapkan pilihan isi dan contoh desain sebelum produksi."}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('faq','faq-2','2','2026-12-22T17:00:00Z','terbit','{"title":"Kapan pesanan bisa tiba?","description":"Waktu produksi bergantung pada jumlah, stok, dan desain. Beri tahu kami kota tujuan serta tanggal barang harus diterima agar kami bisa memeriksa jadwal dan ongkir."}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('faq','faq-3','3','2026-12-22T17:00:00Z','terbit','{"title":"Bagaimana cara memesan?","description":"Pilih paket dan kirim kebutuhan lewat WhatsApp. Setelah spesifikasi, jadwal, desain dan rincian pembayaran disetujui, kami koordinasikan produksi dan pengiriman."}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-0','0','2026-12-22T17:00:00Z','terbit','{"title":"Seminar Kit"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-1','1','2026-12-22T17:00:00Z','terbit','{"title":"Heritage"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-2','2','2026-12-22T17:00:00Z','terbit','{"title":"Healthcare"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-3','3','2026-12-22T17:00:00Z','terbit','{"title":"Corporate Gift"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-4','4','2026-12-22T17:00:00Z','terbit','{"title":"Drinkware"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-5','5','2026-12-22T17:00:00Z','terbit','{"title":"Bags & Pouches"}');
insert into public.qr_content(kind,slug,rank,published_at,status,data) values ('kategori','kategori-6','6','2026-12-22T17:00:00Z','terbit','{"title":"Stationery"}');
commit;
