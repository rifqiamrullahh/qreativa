"use client";
import {
  useState,
  useEffect,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Menu,
  X,
  MessageCircle,
  Search,
  ChevronRight,
  Share2,
} from "lucide-react";
import { Row, wa, lines, asset, money, slugify } from "../lib/data";
import { quote } from "../lib/price.mjs";
const shirts = [
  { id: "tanpa", label: "Tanpa kaos", extra: 0 },
  { id: "polyester", label: "Polyester", extra: 50000 },
  { id: "katun", label: "Katun", extra: 85000 },
];
type Shirt = (typeof shirts)[number];
const ShirtContext = createContext<{
  shirt: Shirt;
  choose: (v: Shirt) => void;
  message: string;
  setMessage: (v: string) => void;
}>({ shirt: shirts[0], choose: () => {}, message: "", setMessage: () => {} });
export function PackageOptions({ children }: { children: ReactNode }) {
  const [shirt, select] = useState(shirts[0]),
    [message, setMessage] = useState("");
  useEffect(() => {
    const read = () =>
      select(
        shirts.find(
          (x) => x.id === new URLSearchParams(location.search).get("kaos"),
        ) || shirts[0],
      );
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function choose(v: Shirt) {
    select(v);
    const u = new URL(location.href);
    if (v.extra) u.searchParams.set("kaos", v.id);
    else u.searchParams.delete("kaos");
    history.replaceState(history.state, "", u);
  }
  return (
    <ShirtContext.Provider value={{ shirt, choose, message, setMessage }}>
      {children}
    </ShirtContext.Provider>
  );
}
function ShirtPicker() {
  const { shirt, choose } = useContext(ShirtContext);
  return (
    <fieldset className="shirt-picker">
      <legend>Tambahan kaos per paket</legend>
      <div>
        {shirts.map((v) => (
          <button
            type="button"
            aria-pressed={v.id === shirt.id}
            key={v.id}
            onClick={() => choose(v)}
          >
            <b>{v.label}</b>
            <span>{v.extra ? "+" + money(v.extra) : "Harga dasar"}</span>
          </button>
        ))}
      </div>
      <span style={{ display: "block", marginTop: 8, fontSize: 14 }}>
        Harga kaos polyester dan katun sudah termasuk sablon.
        {shirt.extra > 0 && " Warna kaos dan desain sablon pada gambar hanya ilustrasi."}
      </span>
    </fieldset>
  );
}
function cover(p: Row, shirt: Shirt) {
  if (p.type === "Paket" && shirt.extra && ["essential", "raras", "nurse-kit", "premium"].includes(p.slug)) {
    return { src: `/paket/${p.slug}-${shirt.id}.webp`, alt: `${p.title} dengan kaos ${shirt.label}` };
  }
  return { src: asset(p.image), alt: p.title };
}
function packagePrice(p: Row, n: number, shirt: Shirt) {
  const base = quote(p, n);
  return base && Number.isSafeInteger(n)
    ? base + (p.type === "Paket" ? shirt.extra : 0)
    : null;
}
function link(p: Row, shirt: Shirt, n?: number) {
  const qs = new URLSearchParams();
  if (p.type === "Paket" && shirt.extra) qs.set("kaos", shirt.id);
  if (n) qs.set("jumlah", String(n));
  return "/katalog/" + p.slug + (qs.toString() ? "?" + qs : "");
}
function variant(shirt: Shirt) {
  return shirt.extra
    ? "1 kaos " + shirt.label + " per paket (+" + money(shirt.extra) + ", sudah termasuk sablon)"
    : "tanpa kaos";
}
function request(p: Row, n: number, shirt: Shirt) {
  const price = packagePrice(p, n, shirt),
    pack = p.type === "Paket",
    unit = pack ? "paket" : "unit";
  return [
    "Halo Qreativa, saya ingin meminta penawaran " + p.title + ".",
    ...(pack ? ["Pilihan: " + variant(shirt)] : []),
    ...(Number.isSafeInteger(n) && n > 0 ? ["Jumlah: " + n + " " + unit] : []),
    ...(price
      ? [
          "Estimasi: " +
            money(price) +
            "/" +
            unit +
            " · Total " +
            money(price * n),
        ]
      : []),
    "Mohon konfirmasi harga, " +
      (pack && shirt.extra ? "ukuran kaos dan desain sablon, " : "") +
      "ongkir serta waktu produksi. Terima kasih.",
  ].join("\n");
}
function useInquiry(msg: string) {
  const { setMessage } = useContext(ShirtContext);
  useEffect(() => {
    setMessage(msg);
    return () => setMessage("");
  }, [msg, setMessage]);
}

const url = () => location.href.split("?")[0];
function track(name: string) {
  navigator.sendBeacon?.(
    "/api/event",
    JSON.stringify({ name, path: location.pathname }),
  );
}
export function Chat({
  s,
  msg: custom,
  label = "Konsultasi Gratis",
  styleName = "btn",
}: {
  s: Row;
  msg?: string;
  label?: string;
  styleName?: string;
}) {
  const { message, shirt } = useContext(ShirtContext);
  const msg =
    custom ||
    message ||
    "Halo Qreativa, saya ingin konsultasi merchandise untuk acara saya." +
      (shirt.extra ? " Pilihan saya " + variant(shirt) + "." : "");
  return (
    <a
      className={styleName}
      href={wa(s, msg)}
      onClick={(e) => {
        track("wa");
        e.currentTarget.href = wa(s, msg + "\n" + url());
      }}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
    >
      <MessageCircle size={19} />
      {label}
    </a>
  );
}
export function Header({ s, page }: { s: Row; page: string }) {
  const [open, toggle] = useState(false);
  const [floating, setFloating] = useState(!!page);
  useEffect(() => {
    track("view");
    const scroll = () => setFloating(!!page || window.scrollY > 420);
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, [page]);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href="/">
            {s.logo ? (
              <img src={asset(s.logo)} alt={s.title} />
            ) : (
              <img src="/QREATIVA.svg" width="156" height="36" alt={s.title} />
            )}
          </a>
          <nav className={open ? "open" : ""}>
            {[
              "Beranda",
              "Katalog",
              "Kalkulator",
              "Inspirasi",
              "Tentang Kami",
            ].map((t, i) => {
              const path = ["", "katalog", "kalkulator", "blog", "tentang"][i];
              return (
                <a
                  key={t}
                  aria-current={page === path ? "page" : undefined}
                  href={"/" + path}
                >
                  {t}
                </a>
              );
            })}
          </nav>
          <Chat s={s} />
          <button
            className="hamb"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {floating && !open && (
        <Chat s={s} styleName="mobileChat btn" label="Tanya via WhatsApp" />
      )}
    </>
  );
}
export function Cards({
  products,
  s,
  picker = true,
}: {
  products: Row[];
  s: Row;
  picker?: boolean;
}) {
  const { shirt } = useContext(ShirtContext);
  return (
    <>
      {picker && products.some((p) => p.type === "Paket") && <ShirtPicker />}
      <div className="grid">
        {products.map((p) => (
          <article className="card" key={p.slug}>
            <a href={link(p, shirt)}>
              <div className="thumb">
                <img loading="lazy" {...cover(p, shirt)} />
              </div>
              <small>{p.category}</small>
              <h3>
                {p.title} <ArrowUpRight size={19} />
              </h3>
              <strong aria-live="polite">
                {p.mode === "Hubungi kami" || !cardPrice(p, shirt)
                  ? "Hubungi kami"
                  : (p.mode === "Mulai dari" ? "Mulai " : "") +
                    money(cardPrice(p, shirt)!)}
              </strong>
              {p.mode !== "Hubungi kami" && (
                <span>
                  {" "}
                  / {p.type === "Satuan" ? "pcs" : "paket"}
                  <small> Acuan {p.qty} unit</small>
                  {p.type === "Paket" && shirt.extra > 0 && (
                    <small> + Kaos {shirt.label} termasuk sablon</small>
                  )}
                </span>
              )}
            </a>
            <Chat
              s={s}
              msg={
                p.type === "Paket"
                  ? request(p, Number(p.qty || 100), shirt)
                  : "Halo Qreativa, boleh minta penawaran " + p.title + "?"
              }
              label="Tanya harga"
              styleName="ask"
            />
          </article>
        ))}
      </div>
    </>
  );
}
function cardPrice(p: Row, shirt: Shirt) {
  return p.type === "Paket"
    ? packagePrice(p, Number(p.qty || 100), shirt)
    : Number(p.price);
}
export function Catalog({
  products,
  s,
  initial = "",
}: {
  products: Row[];
  s: Row;
  initial?: string;
}) {
  const [q, Q] = useState(""),
    [cat, C] = useState(initial),
    [limit, L] = useState(0),
    [use, U] = useState(""),
    [sort, S] = useState(""),
    [pg, P] = useState(1);
  const { shirt } = useContext(ShirtContext);
  useEffect(() => P(1), [shirt]);
  const data = products.filter(
    (p) =>
      (p.title + " " + p.items + " " + p.description)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!cat || slugify(p.category) === cat) &&
      (!use || p.occasion === use) &&
      (!limit ||
        (p.mode !== "Hubungi kami" &&
          !!cardPrice(p, shirt) &&
          cardPrice(p, shirt)! <= limit)),
  );
  if (sort)
    data.sort((a, b) =>
      sort === "baru"
        ? Date.parse(b.published_at) - Date.parse(a.published_at)
        : a.mode === "Hubungi kami"
          ? 1
          : b.mode === "Hubungi kami"
            ? -1
            : ((cardPrice(a, shirt) || 0) - (cardPrice(b, shirt) || 0)) *
              Number(sort),
    );
  return (
    <>
      <div className="filters" onChange={() => P(1)}>
        <label className="search">
          <Search size={19} />
          <input
            aria-label="Cari produk"
            placeholder="Cari produk..."
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        <select
          aria-label="Kategori"
          value={cat}
          onChange={(e) => C(e.target.value)}
        >
          <option value="">Semua kategori</option>
          {Array.from(new Set(products.map((p) => p.category))).map((k) => (
            <option key={k} value={slugify(k)}>
              {k}
            </option>
          ))}
        </select>
        <select aria-label="Kebutuhan" onChange={(e) => U(e.target.value)}>
          <option value="">Semua acara</option>
          {Array.from(
            new Set(products.map((p) => p.occasion).filter(Boolean)),
          ).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <select
          aria-label="Harga maksimum"
          onChange={(e) => L(+e.target.value)}
        >
          <option value="">Semua harga</option>
          {[50000, 75000, 100000, 150000, 200000].map((n) => (
            <option key={n} value={n}>
              Maks. {money(n)}
            </option>
          ))}
        </select>
        <select aria-label="Urutan" onChange={(e) => S(e.target.value)}>
          <option value="">Pilihan kami</option>
          <option value="baru">Terbaru</option>
          <option value="1">Termurah</option>
          <option value="-1">Termahal</option>
        </select>
      </div>
      {products.some((p) => p.type === "Paket") && <ShirtPicker />}
      <Cards
        picker={false}
        products={data.slice((pg - 1) * 12, pg * 12)}
        s={s}
      />
      {!data.length && (
        <p>
          Belum ada yang cocok. Coba ubah filter atau konsultasikan kebutuhan
          Anda.
        </p>
      )}
      {data.length > 12 &&
        Array.from({ length: Math.ceil(data.length / 12) }, (_, i) => (
          <button
            className="btn"
            disabled={pg === i + 1}
            key={i}
            onClick={() => P(i + 1)}
          >
            {i + 1}
          </button>
        ))}
    </>
  );
}
function Gallery({ p, src, alt }: { p: Row; src: string; alt: string }) {
  const [img, I] = useState(src);
  const pics = Array.from(new Set([src, asset(p.image), ...lines(p.gallery)].filter(Boolean)));
  return (
      <div>
        <button
          aria-label="Perbesar foto"
          onClick={() => document.querySelector("dialog")?.showModal()}
        >
          <img className="mainpic" src={asset(img)} alt={img === src ? alt : p.title} />
        </button>
        <dialog onClick={(e) => e.currentTarget.close()}>
          <button aria-label="Tutup">
            <X />
          </button>
          <img alt={img === src ? alt : p.title} src={asset(img)} />
        </dialog>
        {pics.length > 1 &&
          pics.map((x) => (
            <button className="mini" key={x} onClick={() => I(x)}>
              <img src={asset(x)} alt={x === src ? alt : p.title} />
            </button>
          ))}
        <small>{p.photo} · Warna dan stok dikonfirmasi sebelum produksi.</small>
      </div>
  );
}
export function Detail({ p, s }: { p: Row; s: Row }) {
  const { shirt } = useContext(ShirtContext);
  const photo = cover(p, shirt),
    [n, N] = useState(String(p.qty || 100)),
    v = packagePrice(p, +n, shirt);
  useEffect(() => {
    const val = Number(new URLSearchParams(location.search).get("jumlah"));
    if (val > 0 && Number.isSafeInteger(val)) N(String(val));
  }, []);
  const inquiry = request(p, +n, shirt);
  useInquiry(inquiry);
  return (
    <section className="wrap split">
      <Gallery key={photo.src} p={p} {...photo} />
      <div>
        <a href="/katalog">Katalog / {p.category}</a>
        <h1>{p.title}</h1>
        <p>{p.description}</p>
        <ul>
          {lines(p.items).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="pre">{p.spec}</p>
        {p.type === "Paket" && (
          <>
            <ShirtPicker />
            {shirt.extra > 0 && (
              <p className="shirt-note">
                Termasuk 1 kaos {shirt.label} per paket. Ukuran kaos dan desain sablon
                dikonfirmasi melalui WhatsApp.
              </p>
            )}
          </>
        )}
        {p.moq && <p>Min. {p.moq} unit</p>}
        {p.lead && <p>Produksi {p.lead}</p>}
        <label>
          Jumlah unit
          <input
            type="number"
            min="1"
            step="1"
            value={n}
            onChange={(e) => N(e.target.value)}
          />
        </label>
        <p aria-live="polite">
          {v ? (
            <>
              {p.mode} {money(v)}/{p.type === "Paket" ? "paket" : "unit"} ·
              Total <b>{money(v * +n)}</b>
              <small>
                Harga acuan {p.qty} unit. Konfirmasi harga akhir dan ongkir.
              </small>
            </>
          ) : (
            "Konfirmasikan jumlah dan harga kepada kami."
          )}
        </p>
        <Chat s={s} label="Minta Penawaran" msg={inquiry} />
      </div>
    </section>
  );
}
export function Planner({ s, products }: { s: Row; products: Row[] }) {
  const { shirt } = useContext(ShirtContext);
  const [a, set] = useState(["100", "8000000", "", "", ""]),
    [n, b, event, city, pref] = a,
    valid =
      Number.isSafeInteger(+n) && +n > 0 && Number.isSafeInteger(+b) && +b > 0;
  const msg =
    "Halo QREATIVA, saya membutuhkan " +
    n +
    " paket untuk " +
    (event || "acara") +
    " di " +
    (city || "lokasi menyusul") +
    ". Anggaran " +
    money(+b) +
    ". Preferensi " +
    (pref || "fleksibel") +
    ".";
  const matches = products
    .filter(
      (p) =>
        p.type === "Paket" &&
        packagePrice(p, +n, shirt) &&
        packagePrice(p, +n, shirt)! * +n <= +b,
    )
    .sort((x, y) => packagePrice(y, +n, shirt)! - packagePrice(x, +n, shirt)!);
  const inquiry = valid
    ? msg +
      "\nPilihan: " +
      variant(shirt) +
      "\n" +
      (matches
        .map((p) => p.title + " · " + money(packagePrice(p, +n, shirt)! * +n))
        .join("\n") || "Mohon opsi paket custom.")
    : "";
  useInquiry(
    typeof window !== "undefined" && location.pathname.startsWith("/kalkulator")
      ? inquiry
      : "",
  );
  return (
    <section className="blue" id="anggaran">
      <div className="wrap split">
        <div>
          <b className="eyebrow">KALKULATOR ANGGARAN</b>
          <h2>Berapa budget acara Anda?</h2>
          <div className="fields">
            {[
              "Peserta",
              "Total anggaran (Rp)",
              "Jenis acara",
              "Kota tujuan",
              "Produk yang diinginkan",
            ].map((t, i) => (
              <label key={t}>
                {t}
                <input
                  type={i < 2 ? "number" : "text"}
                  min={1}
                  placeholder={
                    ["", "", "Seminar", "Purwokerto", "Tas dan tumbler"][i]
                  }
                  value={a[i]}
                  onChange={(e) =>
                    set(a.map((x, j) => (j === i ? e.target.value : x)))
                  }
                />
              </label>
            ))}
          </div>
          <ShirtPicker />
        </div>
        <div className="sheet" aria-live="polite">
          {!valid ? (
            "Masukkan jumlah peserta dan anggaran yang valid."
          ) : (
            <>
              <small>Batas per peserta</small>
              <h3>{money(Math.floor(+b / +n))}</h3>
              {matches.map((p) => (
                <a className="result" href={link(p, shirt, +n)} key={p.slug}>
                  {p.title}
                  <b>{money(packagePrice(p, +n, shirt)! * +n)}</b>
                  <ChevronRight size={17} />
                </a>
              ))}
              {!matches.length && (
                <p>Belum ada paket yang sesuai. Minta kombinasi khusus.</p>
              )}
              <p>
                Hasil berdasarkan jumlah dan anggaran. Detail acara ikut dikirim
                saat konsultasi. Konfirmasi ongkir dan harga akhir.
              </p>
              <Chat s={s} label="Konsultasi Anggaran" msg={inquiry} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
export function Share() {
  return (
    <button
      className="btn"
      onClick={() =>
        window.open(
          "https://wa.me/?text=" +
            encodeURIComponent(document.title + " " + url()),
          "_blank",
          "noopener",
        )
      }
    >
      <Share2 size={17} /> Bagikan artikel
    </button>
  );
}
