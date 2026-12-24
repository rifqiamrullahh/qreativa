# Qreativa · uji Cloudflare Workers

Cabang ini untuk Worker sementara bernama `qreativa-trial`. Produksi tetap di Vercel melalui cabang main. Jangan menambahkan rute domain produksi selama uji coba.

## Deploy dari GitHub

Setelah Worker diklaim, buka Settings → Builds pada Worker di Cloudflare. Hubungkan repo rifqiamrullahh/qreativa dan pilih cabang `cloudflare-trial`. Gunakan direktori akar, Node 24, build command `npm run cf:build` dan deploy command `npm run cf:deploy`. Nonaktifkan build cabang lain. Pastikan nama Worker sama dengan wrangler.jsonc. Verifikasi paket Free sebelum deploy.

## Pengujian lokal

Jalankan pada Linux dengan Node 24.

```sh
npm ci
npm test
npm run cf:build
npx wrangler deploy --dry-run
npm run cf:preview
```

Jalankan build sebelum Wrangler agar konfigurasi dist/server digunakan. Untuk deploy manual setelah login, periksa akun dengan `npx wrangler whoami` lalu jalankan `npm run cf:deploy`.

## Data dan verifikasi

- Build uji memakai URL dan publishable key Supabase publik yang sama dengan Vercel. Jangan memasukkan service role key. Seluruh perubahan lewat admin nantinya memengaruhi data asli. Gunakan pengujian baca saja.
- URL kanonis tetap di Vercel dan halaman uji memakai noindex. Setelah memutuskan pindah permanen, perbarui NEXT_PUBLIC_SITE_URL, pengaturan indeks, tautan dalam aset serta daftar URL pengalihan Auth Supabase.
- Periksa beranda, katalog, detail, blog, login, dan CRM dari HP. Gunakan akun admin sendiri hanya setelah klaim. Cek waktu CPU dan error di Metrics saat menerima trafik nyata.
- Kode uji memakai vinext dan plugin Cloudflare Vite versi 1 dengan Wrangler. Periksa ulang kompatibilitas bila mengganti versi mayor.

## Pemeriksaan otomatis integrasi

Gunakan kedua perintah npm di atas agar tes harga, pemeriksaan nama Worker, dan pemeriksaan gambar paket berjalan dalam proses Cloudflare Builds. Pemeriksaan menghentikan deploy apabila cabang CI berbeda, Worker salah, atau konfigurasi memuat rute domain produksi. Setelah build Git berhasil, buka /worker-version.json di domain Worker. Nilai revision harus sama dengan 12 karakter pertama commit GitHub yang dibangun. Deployment sementara dari Wrangler tanpa metadata CI tidak menyertakan penanda ini.

Untuk memeriksa deploy otomatis, cocokkan `source` bernilai `workers-builds` dan `revision` di [penanda versi Worker](https://qreativa-trial.odd-marjoram.workers.dev/worker-version.json) dengan commit terbaru di `cloudflare-trial`. Jika build gagal, periksa log di **Deployments → Build history** sebelum mencoba lagi. Jangan mengubah `main` untuk menguji Worker.
