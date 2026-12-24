"use client";
import { useState, useEffect } from "react";
import { Row, db, unpack, slugify, asset, lines } from "../../lib/data";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Menu, X } from "lucide-react";
import "./admin.css";
import Hpp from "./hpp-panel";
import Vendors from "./vendor-panel";
import CRM from "./crm-panel";
const menu: Record<string, string> = {
  dashboard: "Dashboard",
  crm: "CRM",
  vendor: "Vendor",
  hpp: "Kalkulator HPP",
  produk: "Produk",
  kategori: "Kategori",
  artikel: "Artikel",
  galeri: "Portofolio",
  faq: "FAQ",
  ulasan: "Testimoni",
  media: "Media",
  situs: "Pengaturan",
  profil: "Profil",
};
const controls: Record<string, string> = {
  produk:
    "title slug sku category occasion type mode price qty tiers moq lead description items spec image gallery photo featured rank seo meta",
  artikel:
    "title slug category tags author related image description body seo meta rank",
  kategori: "title rank",
  galeri: "title image photo description rank",
  ulasan: "title description rank",
  faq: "title description rank",
  situs:
    "title logo icon headline description image banner phone email city hours instagram tiktok maps tagline about pdf meta",
};
const labels: Record<string, string> = {
  title: "Judul / nama",
  slug: "Slug URL",
  sku: "SKU",
  category: "Kategori",
  occasion: "Jenis acara",
  type: "Jenis produk",
  mode: "Tampilan harga",
  price: "Harga satuan (Rp)",
  qty: "Jumlah acuan",
  tiers: "Harga bertingkat, satu per baris (contoh 200:85000)",
  moq: "Minimal pesanan",
  lead: "Waktu produksi",
  description: "Deskripsi",
  items: "Isi paket, satu per baris",
  spec: "Bahan, ukuran, warna dan opsi logo",
  image: "Foto utama",
  gallery: "Galeri, satu URL per baris",
  photo: "Status foto",
  featured: "Produk unggulan",
  rank: "Urutan (kecil tampil dahulu)",
  seo: "Judul SEO",
  meta: "Deskripsi SEO",
  tags: "Tag",
  author: "Penulis",
  related: "Slug produk terkait",
  body: "Isi artikel",
  logo: "Logo",
  icon: "Favicon",
  headline: "Judul beranda",
  phone: "Nomor WhatsApp",
  email: "Email",
  city: "Alamat",
  hours: "Jam operasional",
  instagram: "URL Instagram",
  tiktok: "URL TikTok",
  maps: "URL Google Maps",
  tagline: "Tagline",
  about: "Tentang kami",
  pdf: "Katalog PDF",
  banner: "Pengumuman",
};
async function upload(file: File) {
  if (
    !db ||
    !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
      file.type,
    ) ||
    file.size > 10485760
  )
    throw Error("Pilih JPG, WebP, PNG atau PDF maksimal 10 MB.");
  const path = crypto.randomUUID() + "." + file.type.split("/")[1],
    bucket = db.storage.from("qr-media");
  const { error } = await bucket.upload(path, file);
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
function Writer({
  initial,
  change,
  notice,
}: {
  initial: string;
  change: (s: string) => void;
  notice: (s: string) => void;
}) {
  const e = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Image,
      TableKit,
    ],
    content: initial || "",
    onUpdate: ({ editor }) => change(editor.getHTML()),
  });
  if (!e) return <p>Memuat editor…</p>;
  const buttons: Record<string, () => unknown> = {
    Tebal: () => e.chain().focus().toggleBold().run(),
    Miring: () => e.chain().focus().toggleItalic().run(),
    "Garis bawah": () => e.chain().focus().toggleUnderline().run(),
    H2: () => e.chain().focus().toggleHeading({ level: 2 }).run(),
    H3: () => e.chain().focus().toggleHeading({ level: 3 }).run(),
    Daftar: () => e.chain().focus().toggleBulletList().run(),
    Nomor: () => e.chain().focus().toggleOrderedList().run(),
    Kutip: () => e.chain().focus().toggleBlockquote().run(),
    Tabel: () => e.chain().focus().insertTable({ rows: 3, cols: 2 }).run(),
    "+ Baris": () => e.chain().focus().addRowAfter().run(),
    "+ Kolom": () => e.chain().focus().addColumnAfter().run(),
    Tautan: () => {
      const href = prompt("Alamat https://");
      if (href?.startsWith("https://"))
        e.chain().focus().setLink({ href }).run();
    },
    Urungkan: () => e.commands.undo(),
  };
  return (
    <div className="wide">
      <b>Isi artikel</b>
      <div className="tools">
        {Object.entries(buttons).map(([k, fn]) => (
          <button type="button" key={k} onClick={fn}>
            {k}
          </button>
        ))}
      </div>
      <EditorContent editor={e} />
      <label>
        Sisipkan gambar
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (ev) => {
            const file = ev.target.files?.[0];
            if (file)
              try {
                e.chain()
                  .focus()
                  .setImage({ src: await upload(file) })
                  .run();
              } catch (err: any) {
                notice(err.message);
              }
          }}
        />
      </label>
    </div>
  );
}
export default function Admin() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, U] = useState(""),
    [tab, T] = useState("dashboard"),
    [msg, M] = useState(""),
    [email, E] = useState(""),
    [pw, P] = useState(""),
    [rows, R] = useState<Row[]>([]),
    [edit, F] = useState<Row | null>(null),
    [busy, B] = useState(false),
    [preview, V] = useState(false),
    [media, A] = useState<string[]>([]),
    [stats, S] = useState<any[]>([]),
    [reset, Z] = useState(false);
  async function refresh() {
    if (!db) return;
    const { error, data } = await db
      .from("qr_content")
      .select("*")
      .order("rank");
    if (error) throw error;
    R(data.map(unpack));
    const assets = await db.storage.from("qr-media").list("", { limit: 500 });
    A(
      (assets.data || []).map(
        (x) => db!.storage.from("qr-media").getPublicUrl(x.name).data.publicUrl,
      ),
    );
    const events = await db
      .from("qr_events")
      .select("name,path")
      .order("created_at", { ascending: false })
      .limit(1000);
    S(events.data || []);
  }
  async function run(fn: () => Promise<void>) {
    M("");
    B(true);
    try {
      await fn();
    } catch (err: any) {
      M(err.message || "Operasi gagal. Coba lagi.");
    } finally {
      B(false);
    }
  }
  async function auth() {
    if (!db) return;
    const {
      data: { user },
    } = await db.auth.getUser();
    if (!user) return;
    const { data, error } = await db.rpc("qr_is_admin");
    if (!data || error) {
      await db.auth.signOut();
      throw Error("Akses admin belum tersedia.");
    }
    U(user.email || "Admin");
    P("");
    await refresh();
  }
  useEffect(() => {
    if (!db) return;
    const sub = db.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        Z(true);
        T("profil");
      }
      if (event === "SIGNED_OUT") {
        U("");
        R([]);
        F(null);
      }
    });
    if (location.pathname.startsWith("/admin/crm")) T("crm");
    if (location.pathname.startsWith("/admin/vendor")) T("vendor");
    if (location.pathname.startsWith("/admin/hpp")) T("hpp");
    run(auth);
    return () => sub.data.subscription.unsubscribe();
  }, []);
  function select(k: string) {
    setMenuOpen(false);
    M("");
    V(false);
    T(k);
    history.replaceState(null, "", ["crm","vendor","hpp"].includes(k) ? "/admin/" + k : "/admin");
    F(k === "situs" ? rows.find((r) => r.kind === "situs") || null : null);
  }
  const set = (k: string, v: any) => F((r) => (r ? { ...r, [k]: v } : r));
  if (!user)
    return (
      <div className="admin login">
        <a className="brand" href="/">
          <img src="/qreativa-square.svg" width="152" height="152" alt="Qreativa" />
        </a>
        <h2>Masuk admin</h2>
        {!db ? (
          <p>
            Login tersedia setelah proyek Supabase terhubung. Katalog publik
            tetap bisa ditinjau.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                const { error } = await db!.auth.signInWithPassword({
                  email,
                  password: pw,
                });
                if (error) throw error;
                await auth();
              });
            }}
          >
            <label>
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => E(e.target.value)}
              />
            </label>
            <label>
              Kata sandi
              <input
                type="password"
                required
                value={pw}
                onChange={(e) => P(e.target.value)}
              />
            </label>
            <button disabled={busy} className="btn">
              Masuk
            </button>
            <button
              type="button"
              onClick={() =>
                run(async () => {
                  if (!email) throw Error("Isi email terlebih dahulu.");
                  const { error } = await db!.auth.resetPasswordForEmail(
                    email,
                    { redirectTo: location.origin + "/admin/login" },
                  );
                  if (error) throw error;
                  M("Periksa email Anda.");
                })
              }
            >
              Lupa kata sandi?
            </button>
          </form>
        )}
        <p role="status">{msg}</p>
      </div>
    );
  const opts: Record<string, string[]> = {
    type: ["Paket", "Satuan"],
    photo: ["Ilustrasi", "Produk aktual"],
    mode: ["Estimasi", "Mulai dari", "Hubungi kami"],
  };
  const list = rows.filter((x) => x.kind === tab);
  async function save(status: string) {
    if (!edit || !db) return;
    const { kind, id, slug, rank, published_at, status: old, ...data } = edit;
    if (!data.title?.trim()) throw Error("Judul perlu diisi.");
    if (
      ["produk", "artikel", "galeri", "situs"].includes(kind) &&
      (!asset(data.image) || data.image.includes("\\"))
    )
      throw Error("Unggah foto utama.");
    if (kind === "produk") {
      if (data.mode === "Hubungi kami") {
        delete data.price;
        delete data.tiers;
      }
      if (
        !data.category ||
        !data.qty ||
        (data.mode !== "Hubungi kami" && !(data.price > 0))
      )
        throw Error("Lengkapi kategori, jumlah acuan dan harga.");
      if (lines(data.tiers).some((x) => !/^\d+:[1-9]\d*$/.test(x)))
        throw Error("Format harga bertingkat misalnya 100:75000.");
    }
    if (kind === "artikel" && !data.body)
      throw Error("Isi artikel terlebih dahulu.");
    if (
      kind === "situs" &&
      (!data.headline || !/^(62|0)8[0-9]{7,13}$/.test(data.phone))
    )
      throw Error("Cek judul dan nomor WA tanpa spasi.");
    const record = {
      kind,
      slug: slugify(slug || data.title) || crypto.randomUUID(),
      status,
      rank: rank || 0,
      published_at: published_at || new Date().toISOString(),
      data,
    };
    const q = db.from("qr_content");
    const { error } = await (
      id ? q.update(record).eq("id", id) : q.insert(record)
    )
      .select("id")
      .single();
    if (error) throw error;
    await refresh();
    select(tab);
    M("Tersimpan.");
    if (kind === "situs") F({ ...edit });
  }
  const counts = stats
    .filter((x) => x.name === "view")
    .reduce(
      (acc, x) => ({ ...acc, [x.path]: (acc[x.path] || 0) + 1 }),
      {} as Record<string, number>,
    );
  return (
    <div className="admin pane">
      <aside onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          document.getElementById("admin-toggle")?.focus();
        }
      }}>
        <a href="/" className="brand">
          <img src="/QREATIVA.svg" width="156" height="36" alt="Qreativa" />
        </a>
        <button
          id="admin-toggle"
          aria-expanded={menuOpen}
          aria-controls="admin-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
          {menuOpen ? "Tutup" : "Menu"}
        </button>
        <div id="admin-menu" role="navigation" aria-label="Menu admin">
          {Object.entries(menu).map(([k, t]) => (
            <button
              key={k}
              className={tab === k ? "active" : ""}
              aria-current={tab === k ? "page" : undefined}
              onClick={() => select(k)}
            >
              {t}
            </button>
          ))}
          <button onClick={() => db!.auth.signOut()}>Keluar</button>
        </div>
      </aside>
      <main>
        <h2>{menu[tab]}</h2>
        {(msg || busy) && <p role="status">{busy ? "Memproses…" : msg}</p>}
        {tab === "crm" && <CRM />}
        {tab === "vendor" && <Vendors />}
        {tab === "hpp" && <Hpp />}
        {tab === "dashboard" && (
          <>
            <div className="grid">
              {["produk", "artikel", "galeri", "faq"].map((k) => (
                <button key={k} onClick={() => select(k)}>
                  {menu[k]}{" "}
                  <h2>
                    {
                      rows.filter(
                        (x) =>
                          x.kind === k &&
                          x.status === "terbit" &&
                          Date.parse(x.published_at) <= Date.now(),
                      ).length
                    }
                  </h2>
                </button>
              ))}
            </div>
            <h3>Statistik</h3>
            <p>
              {stats.filter((x) => x.name === "wa").length} klik WhatsApp dari{" "}
              {stats.length} aktivitas terakhir (maks. 1.000).
            </p>
            {Object.keys(counts)
              .sort((a, b) => counts[b] - counts[a])
              .slice(0, 15)
              .map((k) => (
                <p key={k}>
                  {k} — {counts[k]} tampilan
                </p>
              ))}
          </>
        )}
        {tab === "profil" && (
          <>
            <p>{user}</p>
            <label>
              {reset ? "Atur ulang" : "Ganti"} kata sandi
              <input
                type="password"
                value={pw}
                onChange={(e) => P(e.target.value)}
              />
            </label>
            <button
              onClick={() =>
                run(async () => {
                  const { error } = await db!.auth.updateUser({ password: pw });
                  if (error) throw error;
                  P("");
                  Z(false);
                  M("Kata sandi tersimpan.");
                })
              }
            >
              Simpan
            </button>
          </>
        )}
        {tab === "media" && (
          <>
            <p>Gunakan hanya gambar dan PDF untuk publik. Maksimal 10 MB.</p>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file)
                  run(async () => {
                    await upload(file);
                    await refresh();
                  });
              }}
            />
            <div className="grid">
              {media.map((x) => (
                <div key={x}>
                  {x.endsWith("pdf") ? (
                    <a href={x}>PDF</a>
                  ) : (
                    <img alt="Media" src={x} />
                  )}
                  <button
                    onClick={() =>
                      run(async () => {
                        await navigator.clipboard.writeText(x);
                        M("URL tersalin.");
                      })
                    }
                  >
                    Salin URL
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        {controls[tab] && !edit && tab !== "situs" && (
          <>
            <button
              className="btn"
              onClick={() =>
                F({
                  title: "",
                  slug: "",
                  kind: tab,
                  rank: 0,
                  mode: "Estimasi",
                  type: "Paket",
                  qty: 100,
                  photo: "Ilustrasi",
                  author: "QREATIVA",
                })
              }
            >
              + Tambah {menu[tab]}
            </button>
            {list.map((r) => (
              <div key={r.id} className="record">
                <div>
                  <b>{r.title}</b>
                  <small>
                    {r.status === "terbit" &&
                    Date.parse(r.published_at) > Date.now()
                      ? "Terjadwal"
                      : r.status}
                  </small>
                </div>
                <button onClick={() => F(r)}>Edit</button>
                <button
                  onClick={() => {
                    if (confirm("Hapus " + r.title + " secara permanen?"))
                      run(async () => {
                        const { error } = await db!
                          .from("qr_content")
                          .delete()
                          .eq("id", r.id);
                        if (error) throw error;
                        await refresh();
                      });
                  }}
                >
                  Hapus
                </button>
              </div>
            ))}
          </>
        )}
        {edit && (
          <>
            <div className="fields">
              {controls[tab].split(" ").map((k) => {
                const val = edit[k] ?? "",
                  multi = [
                    "items",
                    "spec",
                    "gallery",
                    "description",
                    "tiers",
                    "about",
                    "meta",
                  ].includes(k),
                  number = ["qty", "rank", "price", "moq"].includes(k);
                if (k === "body")
                  return (
                    <Writer
                      key={edit.id || "new"}
                      initial={val}
                      change={(x) => set(k, x)}
                      notice={M}
                    />
                  );
                if (k === "featured")
                  return (
                    <label key={k}>
                      {labels[k]}
                      <input
                        type="checkbox"
                        checked={!!val}
                        onChange={(e) => set(k, e.target.checked)}
                      />
                    </label>
                  );
                return (
                  <div key={k}>
                    <label>
                      {labels[k]}
                      {opts[k] ? (
                        <select
                          value={val}
                          onChange={(e) => set(k, e.target.value)}
                        >
                          {opts[k].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      ) : multi ? (
                        <textarea
                          value={val}
                          onChange={(e) => set(k, e.target.value)}
                        />
                      ) : (
                        <input
                          list={
                            k === "category"
                              ? "categories"
                              : k === "related"
                                ? "products"
                                : undefined
                          }
                          type={number ? "number" : "text"}
                          value={val}
                          onChange={(e) =>
                            set(k, number ? +e.target.value : e.target.value)
                          }
                        />
                      )}
                    </label>
                    {["image", "icon", "logo", "gallery", "pdf"].includes(
                      k,
                    ) && (
                      <input
                        type="file"
                        multiple={k === "gallery"}
                        accept={
                          k === "pdf"
                            ? "application/pdf"
                            : "image/jpeg,image/png,image/webp"
                        }
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length)
                            run(async () => {
                              const urls = await Promise.all(files.map(upload));
                              set(
                                k,
                                k === "gallery"
                                  ? [...lines(val), ...urls].join("\n")
                                  : urls[0],
                              );
                            });
                        }}
                      />
                    )}
                  </div>
                );
              })}
              {tab !== "situs" && (
                <label>
                  Waktu terbit (waktu lokal perangkat)
                  <input
                    type="datetime-local"
                    value={
                      edit.published_at
                        ? new Date(
                            Date.parse(edit.published_at) -
                              new Date().getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      set(
                        "published_at",
                        e.target.value
                          ? new Date(e.target.value).toISOString()
                          : "",
                      )
                    }
                  />
                </label>
              )}
            </div>
            <datalist id="categories">
              {rows
                .filter((x) => x.kind === "kategori")
                .map((x) => (
                  <option key={x.id}>{x.title}</option>
                ))}
            </datalist>
            <datalist id="products">
              {rows
                .filter((x) => x.kind === "produk")
                .map((x) => (
                  <option key={x.id}>{x.slug}</option>
                ))}
            </datalist>
            <div className="tools dock">
              {tab !== "situs" && (
                <button onClick={() => select(tab)}>Batal</button>
              )}
              <button onClick={() => V(!preview)}>Pratinjau</button>
              {(tab === "situs"
                ? ["terbit"]
                : ["draft", "arsip", "terbit"]
              ).map((k) => (
                <button
                  disabled={busy}
                  className={k === "terbit" ? "active" : ""}
                  key={k}
                  onClick={() => run(() => save(k))}
                >
                  {k === "terbit"
                    ? "Publikasikan"
                    : k === "arsip"
                      ? "Arsipkan"
                      : "Simpan draf"}
                </button>
              ))}
            </div>
            {preview && (
              <article className="prose">
                <h2>{edit.title}</h2>
                {edit.image && <img src={asset(edit.image)} alt="Pratinjau" />}
                <p>{edit.description}</p>
                {edit.kind === "produk" && (
                  <p>
                    {edit.mode}{" "}
                    {edit.mode !== "Hubungi kami" &&
                      "Rp" + Number(edit.price || 0).toLocaleString("id-ID")}
                  </p>
                )}
                <p className="pre">{edit.items}</p>
                {edit.body && (
                  <iframe
                    sandbox=""
                    title="Artikel"
                    srcDoc={
                      "<style>img{max-width:100%}body{font:18px sans-serif}</style>" +
                      edit.body
                    }
                  />
                )}
              </article>
            )}
          </>
        )}
      </main>
    </div>
  );
}
