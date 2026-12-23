"use client";
import { useState, useEffect } from "react";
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
const url = () => location.href.split("?")[0];
function track(name: string) {
  navigator.sendBeacon?.(
    "/api/event",
    JSON.stringify({ name, path: location.pathname }),
  );
}
export function Chat({
  s,
  msg = "Halo QREATIVA, saya ingin konsultasi merchandise untuk acara saya.",
  label = "Konsultasi Gratis",
  styleName = "btn",
}: {
  s: Row;
  msg?: string;
  label?: string;
  styleName?: string;
}) {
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
export function Cards({ products, s }: { products: Row[]; s: Row }) {
  return (
    <div className="grid">
      {products.map((p) => (
        <article className="card" key={p.slug}>
          <a href={"/katalog/" + p.slug}>
            <div className="thumb">
              <img loading="lazy" alt={p.title} src={asset(p.image)} />
            </div>
            <small>{p.category}</small>
            <h3>
              {p.title} <ArrowUpRight size={19} />
            </h3>
            <strong>
              {p.mode === "Hubungi kami"
                ? p.mode
                : (p.mode === "Mulai dari" ? "Mulai " : "") + money(p.price)}
            </strong>
            {p.mode !== "Hubungi kami" && (
              <span>
                {" "}
                / {p.type === "Satuan" ? "pcs" : "paket"}
                <small> Acuan {p.qty} unit</small>
              </span>
            )}
          </a>
          <Chat
            s={s}
            msg={"Halo QREATIVA, boleh minta penawaran " + p.title + "?"}
            label="Tanya harga"
            styleName="ask"
          />
        </article>
      ))}
    </div>
  );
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
  const data = products.filter(
    (p) =>
      (p.title + " " + p.items + " " + p.description)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!cat || slugify(p.category) === cat) &&
      (!use || p.occasion === use) &&
      (!limit || (p.mode !== "Hubungi kami" && p.price <= limit)),
  );
  if (sort)
    data.sort((a, b) =>
      sort === "baru"
        ? Date.parse(b.published_at) - Date.parse(a.published_at)
        : a.mode === "Hubungi kami"
          ? 1
          : b.mode === "Hubungi kami"
            ? -1
            : (a.price - b.price) * Number(sort),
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
          {[50000, 75000, 100000, 150000].map((n) => (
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
      <Cards products={data.slice((pg - 1) * 12, pg * 12)} s={s} />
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
export function Detail({ p, s }: { p: Row; s: Row }) {
  const [img, I] = useState(p.image),
    [n, N] = useState(String(p.qty || 100)),
    v = quote(p, +n),
    pics = [p.image, ...lines(p.gallery)];
  return (
    <section className="wrap split">
      <div>
        <button
          aria-label="Perbesar foto"
          onClick={() => document.querySelector("dialog")?.showModal()}
        >
          <img className="mainpic" src={asset(img)} alt={p.title} />
        </button>
        <dialog onClick={(e) => e.currentTarget.close()}>
          <button aria-label="Tutup">
            <X />
          </button>
          <img alt={p.title} src={asset(img)} />
        </dialog>
        {pics.length > 1 &&
          pics.map((x) => (
            <button className="mini" key={x} onClick={() => I(x)}>
              <img src={asset(x)} alt={p.title} />
            </button>
          ))}
        <small>{p.photo} · Warna dan stok dikonfirmasi sebelum produksi.</small>
      </div>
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
              {p.mode} {money(v)}/unit · Total <b>{money(v * +n)}</b>
              <small>
                Harga acuan {p.qty} unit. Konfirmasi harga akhir dan ongkir.
              </small>
            </>
          ) : (
            "Konfirmasikan jumlah dan harga kepada kami."
          )}
        </p>
        <Chat
          s={s}
          label="Minta Penawaran"
          msg={
            "Halo QREATIVA, saya tertarik dengan " +
            p.title +
            (+n > 0 ? " untuk " + n + " unit" : "") +
            (v ? ", estimasi " + money(v * +n) : "") +
            ". Mohon informasi harga dan waktu produksi."
          }
        />
      </div>
    </section>
  );
}
export function Planner({ s, products }: { s: Row; products: Row[] }) {
  const [a, set] = useState(["100", "8000000", "", "", ""]),
    [n, b, event, city, pref] = a,
    valid = Number.isInteger(+n) && +n > 0 && +b > 0;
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
      (p) => p.type !== "Satuan" && quote(p, +n) && quote(p, +n) * +n <= +b,
    )
    .sort((x, y) => quote(y, +n) - quote(x, +n));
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
        </div>
        <div className="sheet" aria-live="polite">
          {!valid ? (
            "Masukkan jumlah peserta dan anggaran yang valid."
          ) : (
            <>
              <small>Batas per peserta</small>
              <h3>{money(Math.floor(+b / +n))}</h3>
              {matches.map((p) => (
                <a className="result" href={"/katalog/" + p.slug} key={p.slug}>
                  {p.title}
                  <b>{money(quote(p, +n) * +n)}</b>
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
              <Chat
                s={s}
                label="Konsultasi Anggaran"
                msg={
                  msg +
                  " Pilihan paket " +
                  (matches.map((p) => p.title).join(", ") || "custom")
                }
              />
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
