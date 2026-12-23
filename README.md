# QREATIVA by HQ

Proyek Qreativa sudah dimigrasikan. Jangan ulangi migrasi awal. Build produksi Vercel otomatis memakai URL dan kunci publik Qreativa jika tidak diatur. Gunakan variabel terpisah untuk staging.
Katalog dan blog Next.js App Router, TypeScript, CSS responsif dan Supabase. WhatsApp awal 081292923132.

## Menjalankan aplikasi

Gunakan Node 24 dan npm. Jalankan `npm ci`, lalu `npm run dev`. Tanpa kedua variabel publik Supabase, halaman publik memakai data lokal dari lib/seed.mjs dan admin menampilkan status koneksi. Jangan gunakan mode ini untuk menguji penyimpanan. Setelah terhubung, sumber konten adalah database.

## Menghubungkan proyek yang sudah ada

1. Cocokkan pemilik repo dan project ref Supabase. Tinjau migrasi yang sudah diterapkan, kebijakan storage yang ada dan potensi tabrakan objek berawalan qr_. Pertahankan riwayat Git dan perubahan yang sudah ada.
2. Terapkan supabase/migrations/202612230001_qreativa.sql sekali melalui editor SQL atau alur migrasi proyek yang sudah ditinjau. Transaksi membuat tabel, hak akses, bucket publik qr-media dan data awal. Tidak memerlukan service role di website.
3. Buat atau undang pemilik melalui Supabase Auth. Salin UUID akun yang benar, ganti placeholder pada perintah berikut, lalu jalankan dari SQL Editor dengan hak pengelola.

```sql
insert into public.qr_admins(user_id)
values ('UUID_AKUN_PEMILIK'::uuid)
on conflict do nothing;
```

4. Isi .env.local berdasarkan .env.example. NEXT_PUBLIC_SUPABASE_URL adalah URL proyek dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY merupakan publishable key. Jangan masukkan secret atau service role. NEXT_PUBLIC_SITE_URL harus berupa URL kanonis https tanpa garis miring terakhir.
5. Di Vercel, hubungkan repository sesuai tim tujuan, pilih Next.js dan direktori berisi package.json, tambahkan variabel publik di atas, lalu deploy. Di Supabase Auth masukkan URL situs dan alamat lengkap /admin/login ke redirect allowlist untuk pemulihan kata sandi. Pakai database pengujian terpisah untuk uji tulis pratinjau.
6. Periksa kembali akun admin dan nonadmin, unggahan, sitemap.xml, robots.txt, harga dan tautan WhatsApp di domain produksi. Nonaktifkan pendaftaran terbuka jika proyek hanya untuk CMS ini.

## Pengelolaan konten

- Buka /admin/login. Gunakan Produk untuk menambah, mengarsipkan atau menerbitkan paket. Centang Produk unggulan untuk beranda. Kategori aktif tampil bila ada produk dengan nama kategori yang sama. Cocokkan ulang nama kategori pada produk jika mengganti nama.
- Harga bertingkat ditulis satu batas per baris, misalnya 200:90000. Harga acuan dipakai sebagai estimasi jika jumlah tidak cocok dengan tingkatan. Jangan memasukkan HPP ke data produk publik.
- Pengaturan mengelola logo, foto, profil, tautan dan nomor WhatsApp. Katalog PDF merupakan berkas mandiri. Unggah PDF terbaru apabila isi atau harga berubah. PDF awal meminta pembaca membalas pengirim.
- Unggah hanya aset untuk konsumsi publik (JPG, PNG, WebP, PDF hingga 10 MB). File tetap dapat dibuka melalui URL publik walaupun artikel masih berupa draf. Media menampilkan maksimal 500 berkas.
- Artikel memakai editor Tiptap. Tentukan kategori, slug produk terkait dan waktu terbit. Publikasi terjadwal terlihat ketika halaman dimuat ulang setelah waktunya. Statistik menampilkan maksimal 1.000 aktivitas terbaru, termasuk kunjungan berulang. Klik WA bukan bukti pesanan.
- C2 menyiapkan tabel internal qr_vendors, qr_costs, qr_customers dan qr_deals dengan akses admin. Antarmuka procurement belum menjadi bagian rilis ini.
- Periksa kembali stok, tarif kirim, harga, izin motif dan logo. Empat visual awal adalah ilustrasi. Logo awal berupa teks.

## Pengujian

Jalankan `npm test`, lalu `npm run build` dan `npm start`. Untuk uji admin dengan API tiruan, gunakan salinan lokal tanpa kredensial asli. Jalankan server pengembangan dengan NEXT_PUBLIC_SUPABASE_URL=https://demo.supabase.co dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test pada port 3013. Jalankan `python tests/admin_smoke.py` dengan Playwright dan Chromium terpasang. Tes ini tidak menggantikan pengujian integrasi live.
