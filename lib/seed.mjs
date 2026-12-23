const img = (n) => "/images/QREATIVA_" + n.replace(" ", "_") + ".webp";
const products = [
  [
    "Premium",
    100000,
    "Seminar Kit",
    "Perusahaan",
    "Satu set untuk konferensi dan pelatihan perusahaan, dengan desain senada pada tas, botol, dan buku.",
    "Tas jinjing kanvas|Botol sport stainless 500 ml|Buku spiral A6|Pulpen logam|Kartu ucapan",
  ],
  [
    "Raras",
    75000,
    "Heritage",
    "Suvenir",
    "Hadiah untuk pembicara atau tamu acara. Motif pouch mengikuti stok dan akan dikonfirmasi sebelum produksi.",
    "Pouch batik beritsleting ±20,5 × 15 cm|Buku spiral A5 bersampul motif batik|Pulpen|Kartu ucapan",
  ],
  [
    "Nurse Kit",
    85000,
    "Healthcare",
    "Kesehatan",
    "Perlengkapan ringkas untuk peserta workshop dan pelatihan tenaga kesehatan.",
    "Pouch serbaguna 18 × 9 × 7 cm|Botol sport stainless 500 ml|Buku spiral A6|Pulpen|Penjepit kartu identitas tarik",
  ],
  [
    "Essential",
    35000,
    "Seminar Kit",
    "Kampus",
    "Pilihan praktis untuk seminar kampus dan acara komunitas. Tas bisa disablon satu warna pada satu sisi.",
    "Tas spunbond 25 × 35 cm|Blok catatan A5|Pulpen putih|Stiker acara",
  ],
].map(([title, price, category, occasion, description, items], i) => ({
  kind: "produk",
  slug: title.toLowerCase().replace(" ", "-"),
  title,
  price,
  category,
  occasion,
  description,
  items: items.split("|").join("\n"),
  image: img(title),
  featured: true,
  rank: i,
  mode: "Estimasi",
  qty: 100,
  photo: "Ilustrasi",
  type: "Paket",
}));
const articles = [
  [
    "Menghitung anggaran seminar kit untuk 100 peserta",
    "Panduan",
    "Essential",
    "Bagi anggaran, sisihkan biaya pengiriman, lalu pilih isi yang paling dibutuhkan peserta.",
    "<h2>Mulai dari batas per peserta</h2><p>Dengan anggaran Rp5 juta untuk 100 orang, batas biaya per peserta adalah Rp50.000. Jika Rp500.000 disisihkan untuk pengiriman dan kebutuhan cadangan, tersisa Rp45.000 per paket.</p><h2>Susun prioritas</h2><p>Untuk seminar singkat, cukup sediakan tas, blok catatan dan pulpen. Gunakan sisa anggaran untuk menambah jumlah paket bagi panitia atau memperbesar ukuran tas jika materi dibagikan dalam map.</p><h2>Periksa penawaran</h2><p>Mintalah rincian biaya cetak, kemasan, pajak, dan pengiriman ke lokasi. Bandingkan total untuk jumlah yang sama, lalu pastikan tanggal barang tiba sebelum hari acara.</p>",
  ],
  [
    "Apa yang perlu masuk dalam kit pelatihan perawat?",
    "Inspirasi",
    "Nurse Kit",
    "Pilih perlengkapan yang bisa dipakai dari meja registrasi sampai sesi praktik.",
    "<h2>Saat registrasi</h2><p>Periksa apakah panitia sudah menyediakan penjepit kartu identitas. Jika sudah, anggarannya bisa dialihkan ke pouch yang lebih besar.</p><h2>Saat praktik</h2><p>Buku A6 mudah dibawa dari satu sesi ke sesi berikutnya. Coba masukkan pulpen, penjepit, dan alat tulis lain ke sampel pouch untuk memastikan ukurannya sesuai.</p><h2>Setelah acara</h2><p>Pilih desain botol yang sederhana agar tetap nyaman dipakai sehari-hari. Konfirmasi posisi logo dan warna sablon pada contoh desain sebelum mencetak seluruh pesanan.</p>",
  ],
  [
    "Memadukan motif batik dengan identitas acara",
    "Heritage",
    "Raras",
    "Gunakan satu motif sebagai penghubung antara pouch, sampul buku, dan kartu ucapan.",
    "<h2>Mulai dari kain yang tersedia</h2><p>Minta foto stok terbaru dan tanyakan berapa buah yang bisa dibuat dengan motif sama. Tentukan sejak awal apakah variasi motif dapat diterima panitia.</p><h2>Pilih warna pengikat</h2><p>Ambil satu warna dari kain untuk tulisan pada buku. Sisakan bidang polos di sekitar logo agar tetap terbaca, terutama jika motifnya padat.</p><h2>Setujui sampel</h2><p>Bandingkan kain dan hasil cetak sampul di bawah cahaya yang sama. Gunakan motif yang berizin untuk dicetak ulang dan sepakati alternatif jika stok berubah.</p>",
  ],
].map(([title, category, related, description, body], i) => ({
  kind: "artikel",
  title,
  category,
  related: related.toLowerCase().replace(" ", "-"),
  description,
  body,
  image: img(related),
  author: "QREATIVA",
  rank: i,
  slug: title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, ""),
}));
const faq = [
  [
    "Berapa minimal pemesanan?",
    "Jumlah minimum mengikuti produk dan metode cetak. Harga contoh memakai pesanan 100 paket sejenis. Kirim jumlah kebutuhan untuk mendapatkan penawaran.",
  ],
  [
    "Bisa menyesuaikan isi dan logo?",
    "Bisa. Beri tahu kami produk wajib, anggaran dan identitas acara. Kami siapkan pilihan isi dan contoh desain sebelum produksi.",
  ],
  [
    "Kapan pesanan bisa tiba?",
    "Waktu produksi bergantung pada jumlah, stok, dan desain. Beri tahu kami kota tujuan serta tanggal barang harus diterima agar kami bisa memeriksa jadwal dan ongkir.",
  ],
  [
    "Bagaimana cara memesan?",
    "Pilih paket dan kirim kebutuhan lewat WhatsApp. Setelah spesifikasi, jadwal, desain dan rincian pembayaran disetujui, kami koordinasikan produksi dan pengiriman.",
  ],
].map(([title, description], i) => ({
  kind: "faq",
  title,
  description,
  slug: "faq-" + i,
  rank: i,
}));
export const seed = [
  {
    kind: "situs",
    slug: "utama",
    title: "QREATIVA",
    phone: "6281292923132",
    headline: "Bikin merchandise yang berkesan.",
    description:
      "Pilih seminar kit dan hadiah perusahaan sesuai anggaran. Kami bantu dari desain hingga pengiriman ke seluruh Indonesia.",
    image: img("Premium"),
    pdf: "/Katalog_QREATIVA.pdf",
    city: "Purwokerto, Indonesia",
    tagline: "Kreatif untuk Bisnis Bertumbuh.",
  },
  ...products,
  ...articles,
  ...faq,
  ...[
    "Seminar Kit",
    "Heritage",
    "Healthcare",
    "Corporate Gift",
    "Drinkware",
    "Bags & Pouches",
    "Stationery",
  ].map((title, i) => ({
    title,
    rank: i,
    kind: "kategori",
    slug: "kategori-" + i,
  })),
].map((x) => ({
  status: "terbit",
  rank: 0,
  published_at: "2026-12-22T17:00:00Z",
  ...x,
}));
