"use client";
import { useEffect, useState } from "react";
import { db } from "../../lib/data";
import "./hpp.css";
import Quote from "./quote";

type Offer = {
  id: string;
  name: string;
  product: string;
  price: string;
  unit: string;
  moq: string;
  stage: string;
  notes: string;
  date: string;
  category: string;
  lead: string;
};
const empty = {
  id: "",
  label: "",
  price: "",
  use: "1",
  yieldQty: "1",
  min: "1",
};
type Line = typeof empty & { saved?: Offer };
function line(v: Offer, yieldQty = "1") {
  return {
    ...empty,
    saved: v,
    id: v.id,
    price: String(v.price),
    min: v.moq.match(/^\d+/)?.[0] || "1",
    yieldQty,
  };
}
function rp(n: number) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}
function num(s: string, min = 0) {
  return /^\d+$/.test(s) && Number(s) >= min && Number.isSafeInteger(Number(s));
}
const defaults = {
  qty: "100",
  sale: "35000",
  target: "25",
  ship: "0",
  print: "0",
  other: "0",
};
const labels = {
  qty: "Jumlah set",
  sale: "Harga jual / set",
  target: "Target margin (%)",
  ship: "Total ongkir",
  print: "Total desain & cetak ekstra",
  other: "Total biaya lain",
};
function input(label: string, value: string, onChange: (v: string) => void) {
  return (
    <label>
      {label}
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
type Snapshot = {
  title: string;
  lines: Line[];
  d: typeof defaults;
  total: number;
  parts: { name: string; cost: number; buy: number; unit: string }[];
};
type Saved = { id: string; created_at: string; snapshot: Snapshot };
function History({
  active,
  restore,
}: {
  active: Snapshot | null;
  restore: (v: Snapshot) => void;
}) {
  const [saved, S] = useState<Saved[]>([]),
    [pins, P] = useState<string[]>([]),
    [msg, M] = useState(""),
    [busy, B] = useState(true),
    [search, Q] = useState(""),
    [more, R] = useState(false);
  async function read(start = 0) {
    B(true);
    M("");
    try {
      const { data, error } = await db!
        .from("qr_hpp")
        .select("id,created_at,snapshot")
        .order("created_at", { ascending: false })
        .range(start, start + 29);
      if (error) throw error;
      S((old) => (start ? [...old, ...data] : data));
      R(data.length === 30);
    } catch {
      M("Riwayat tidak dapat dimuat. Coba lagi.");
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    void read();
  }, []);
  async function save() {
    if (!active || !active.title.trim()) {
      M("Lengkapi nama proyek dan hitungan terlebih dahulu.");
      return;
    }
    B(true);
    M("");
    try {
      const { data, error } = await db!
        .from("qr_hpp")
        .insert({ snapshot: active })
        .select("id,created_at,snapshot")
        .single();
      if (error || !data) throw error;
      S((old) => [data, ...old]);
      P((old) => [data.id, ...old].slice(0, 3));
      Q("");
      M(
        "Versi tersimpan. Ubah komponen atau buka versi lain untuk membandingkan.",
      );
    } catch {
      M("Gagal menyimpan. Periksa koneksi dan akses admin.");
    } finally {
      B(false);
    }
  }
  const chosen = saved.filter((s) => pins.includes(s.id));
  const options = [
    ...(active ? [{ id: "live", snapshot: active }] : []),
    ...chosen,
  ].sort(
    (a, b) =>
      a.snapshot.total / +a.snapshot.d.qty -
      b.snapshot.total / +b.snapshot.d.qty,
  );
  const same = new Set(options.map((o) => +o.snapshot.d.qty)).size === 1;
  return (
    <article className="hqhistory">
      <div className="hprow">
        <h3>Riwayat simulasi</h3>
        <button disabled={busy || !active} onClick={save}>
          Simpan versi
        </button>
      </div>
      <p>
        Setiap simpan membuat versi baru. Pilih hingga tiga versi untuk
        dibandingkan dengan hitungan aktif.
      </p>
      {msg && (
        <p className="hpnote" aria-live="polite">
          {msg}
        </p>
      )}
      <details>
        <summary>
          Buka riwayat ({saved.length}
          {more ? "+" : ""})
        </summary>
        <label>
          Cari versi
          <input
            type="search"
            value={search}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        {saved
          .filter((s) =>
            s.snapshot.title.toLowerCase().includes(search.toLowerCase()),
          )
          .map(({ id, created_at, snapshot: a }) => (
            <div key={id} className="hqline">
              <b>
                {a.title} · {a.d.qty} set
              </b>
              <p>
                {new Date(created_at).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                WIB · {rp(a.total)}
              </p>
              <div className="hprow">
                <button
                  aria-pressed={pins.includes(id)}
                  disabled={!pins.includes(id) && pins.length >= 3}
                  onClick={() =>
                    P((old) =>
                      old.includes(id)
                        ? old.filter((k) => k !== id)
                        : [...old, id],
                    )
                  }
                >
                  {pins.includes(id) ? "Lepas" : "Bandingkan"}
                </button>
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        "Buka versi ini? Perubahan aktif yang belum disimpan akan diganti.",
                      )
                    ) {
                      restore(a);
                      M("");
                    }
                  }}
                >
                  Buka versi
                </button>
              </div>
            </div>
          ))}
        <button disabled={busy} onClick={() => read(more ? saved.length : 0)}>
          {busy ? "Memuat…" : more ? "Muat lagi" : "Muat ulang"}
        </button>
      </details>
      {chosen.length > 0 && (
        <>
          <div className="hprow">
            <h3>Bandingkan vendor</h3>
            <button onClick={() => P([])}>Bersihkan pilihan</button>
          </div>
          <p>
            {same
              ? "Urutan HPP terendah. Pastikan spesifikasi, pajak dan ongkir setara."
              : "Jumlah set berbeda. Bandingkan HPP per set dan cek kembali harga bertingkat."}
          </p>
          <div className="hqcards">
            {options.map(({ id, snapshot: a }) => {
              const diff = a.total - options[0].snapshot.total,
                sales = +a.d.sale * +a.d.qty;
              return (
                <div key={id}>
                  <small>
                    {id === "live" ? "AKTIF" : "VERSI " + id.slice(0, 6)}
                  </small>
                  <h4>
                    {a.title} · {a.d.qty} set
                  </h4>
                  <strong>{rp(Math.ceil(a.total / +a.d.qty))} / set</strong>
                  <p>
                    Modal {rp(a.total)}
                    <br />
                    Jual {rp(+a.d.sale)} / set
                    <br />
                    Margin{" "}
                    {(((sales - a.total) * 100) / sales)
                      .toFixed(2)
                      .replace(".", ",")}
                    %
                  </p>
                  {same && options.length > 1 && (
                    <b>
                      {diff
                        ? "+" + rp(diff) + " dari terendah"
                        : "Modal terendah"}
                    </b>
                  )}
                  {a.parts.map((p, i) => (
                    <p key={i}>
                      {p.name}
                      <br />
                      {p.buy} {p.unit} · {rp(p.cost)}
                    </p>
                  ))}
                  <small>
                    Biaya tambahan {rp(+a.d.ship + +a.d.print + +a.d.other)}
                  </small>
                </div>
              );
            })}
          </div>
        </>
      )}
    </article>
  );
}
export default function Hpp() {
  const [revision, V] = useState(0);
  const [offers, O] = useState<Offer[]>([]),
    [lines, L] = useState<Line[]>([]),
    [d, D] = useState(defaults),
    [notice, N] = useState(""),
    [title, T] = useState("Essential"),
    [copy, F] = useState("");
  function sample(all: Offer[]) {
    V((n) => n + 1);
    const kit = all.find(
      (x) => x.name === "Solusi Promosi" && x.category === "Seminar kit",
    );
    const sticker = all.find(
      (x) => x.name === "Desa Percetakan" && x.category === "Stiker",
    );
    if (!kit || !sticker) {
      N("Contoh tidak tersedia. Pilih komponen secara manual.");
      L([{ ...empty }]);
      return;
    }
    L([line(kit), line(sticker, "20")]);
    D(defaults);
    T("Essential");
    F("");
    N("");
  }
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data, error } = await db!
          .from("qr_vendors")
          .select("id,name,details")
          .order("name");
        if (error) throw error;
        if (!active) return;
        const all: Offer[] = data
          .map((v) => ({ ...v.details, id: v.id, name: v.name }))
          .filter((v) => v.stage !== "Arsip");
        O(all);
        sample(all);
      } catch {
        if (active) {
          N("Gagal memuat vendor. Muat ulang atau isi manual.");
          L([{ ...empty }]);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);
  const qty = +d.qty,
    sale = +d.sale,
    target = +d.target;
  const parts = lines.map((x) => {
    const vendor = x.saved || offers.find((v) => v.id === x.id);
    const need = Math.ceil((qty * Number(x.use)) / Number(x.yieldQty));
    const buy = Math.max(need, Number(x.min)),
      cost = buy * Number(x.price);
    return {
      vendor,
      need,
      buy,
      cost,
      unit: vendor?.unit || "unit",
      name: vendor ? vendor.name + " · " + vendor.product : x.label,
    };
  });
  const goods = parts.reduce((n, p) => n + p.cost, 0),
    extras = +d.ship + +d.print + +d.other,
    total = goods + extras;
  const revenue = qty * sale,
    profit = revenue - total,
    limit = Math.floor((revenue * (100 - target)) / 100),
    gap = limit - total;
  const valid =
    lines.length > 0 &&
    lines.every(
      (x) =>
        !!(x.id || x.label.trim()) &&
        [x.price, x.min, x.use, x.yieldQty].every((s) => num(s, 1)),
    ) &&
    Object.values(d).every((s) => num(s)) &&
    qty > 0 &&
    sale > 0 &&
    target < 100 &&
    Number.isSafeInteger(total * 100) &&
    Number.isSafeInteger(revenue * 100);
  const suggested = Math.ceil((total * 100) / (qty * (100 - target)));
  const margin = ((profit / revenue) * 100).toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  });
  const summary = valid
    ? [
        "Simulasi internal • " + title + " • " + qty + " set",
        ...parts.map(
          (p) => p.name + " × " + p.buy + " " + p.unit + " = " + rp(p.cost),
        ),
        "Ongkir " +
          rp(+d.ship) +
          " • Cetak ekstra " +
          rp(+d.print) +
          " • Lain " +
          rp(+d.other),
        "Modal " + rp(total) + " • HPP/set " + rp(Math.ceil(total / qty)),
        "Jual/set " + rp(sale) + " • Omzet " + rp(revenue),
        "Selisih " + rp(profit) + " • Margin " + margin + "%",
        "Minimum untuk margin " + target + "% = " + rp(suggested) + "/set",
      ].join("\n")
    : "";
  function change(i: number, x: Line) {
    L(lines.map((a, j) => (i === j ? x : a)));
  }
  function fields(names: (keyof typeof d)[]) {
    return (
      <div className="hpgrid">
        {names.map((k) => (
          <div key={k}>
            {input(labels[k], d[k], (s) => D({ ...d, [k]: s }))}
          </div>
        ))}
      </div>
    );
  }
  if (!lines.length) return <p>Memuat harga vendor…</p>;
  return (
    <section className="hpp" onChange={() => F("")}>
      <div className="hprow">
        <b>Simulasi internal</b>
        <button onClick={() => sample(offers)}>Contoh Essential</button>
        <button
          onClick={() => {
            V((n) => n + 1);
            L([{ ...empty }]);
            D(defaults);
            T("");
            F("");
            N("");
          }}
        >
          Hitung baru
        </button>
      </div>
      {notice && <p>{notice}</p>}
      <label>
        Nama proyek
        <input value={title} onChange={(e) => T(e.target.value)} />
      </label>
      {fields(["qty", "sale", "target"])}
      {title === "Essential" && (
        <p className="hpnote">
          Contoh awal memakai 20 stiker per lembar dan biaya ekstra Rp0.
          Pastikan hasil potong, bahan tas, pulpen putih dan ongkir sebelum
          menawarkan harga.
        </p>
      )}
      <h3>Komponen pesanan</h3>
      <p>
        Isi pemakaian per set dan hasil per satuan beli. Contoh untuk stiker,
        pakai 1 per set dan isi 20 jika satu lembar menghasilkan 20 stiker.
        Seluruh pembelian minimum dibebankan ke pesanan ini.
      </p>
      {lines.map((x, i) => {
        const { vendor: v, buy, cost, need, unit } = parts[i];
        const patch = (k: keyof Line) => (s: string) =>
          change(i, { ...x, [k]: s });
        return (
          <article key={i}>
            <div className="hprow">
              <b>Komponen {i + 1}</b>
              {lines.length > 1 && (
                <button
                  onClick={() => {
                    L(lines.filter((_, j) => i !== j));
                    F("");
                  }}
                >
                  Hapus komponen
                </button>
              )}
            </div>
            <label>
              Vendor dan produk
              <select
                value={x.id}
                onChange={(e) => {
                  const o = offers.find((a) => a.id === e.target.value);
                  change(i, o ? line(o) : { ...empty });
                }}
              >
                <option value="">Isi manual</option>
                {v && !offers.some((o) => o.id === v.id) && (
                  <option value={v.id}>{v.name} (arsip)</option>
                )}
                {Array.from(new Set(offers.map((a) => a.category)))
                  .sort()
                  .map((c) => (
                    <optgroup key={c} label={c}>
                      {offers
                        .filter((a) => a.category === c)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} · {a.product}
                          </option>
                        ))}
                    </optgroup>
                  ))}
              </select>
            </label>
            {v ? (
              <>
                <b>
                  {v.name} · {v.product}
                </b>
                <p>
                  {v.stage} · {v.date} · {rp(+v.price)}/{unit}
                  <br />
                  MOQ {v.moq} · {v.lead || "Tanya durasi"}
                  <br />
                  {v.notes}
                </p>
              </>
            ) : (
              <label>
                Nama komponen
                <input
                  value={x.label}
                  onChange={(e) => patch("label")(e.target.value)}
                />
              </label>
            )}
            <div className="hpgrid">
              {input("Harga / " + unit, x.price, patch("price"))}
              {input("Min. beli (" + unit + ")", x.min, patch("min"))}
              {input("Pakai / set", x.use, patch("use"))}
              {input("Hasil / " + unit, x.yieldQty, patch("yieldQty"))}
            </div>
            {Number.isSafeInteger(cost) && cost > 0 && need > 0 && (
              <strong>
                Beli {buy} {unit} {buy > need ? "(terkena MOQ) " : ""}·{" "}
                {rp(cost)}
              </strong>
            )}
          </article>
        );
      })}
      <button
        onClick={() => {
          L([...lines, { ...empty }]);
          F("");
        }}
      >
        + Tambah komponen
      </button>
      <h3>Biaya satu pesanan (Rp)</h3>
      {fields(["ship", "print", "other"])}
      <p>
        Periksa harga sesuai jumlah, satuan dan syarat MOQ. Simpan versi sebelum
        keluar. Untuk mengganti acuan lama, pilih ulang vendor.
      </p>
      {!valid ? (
        <p role="alert">
          Lengkapi komponen dan angka bulat tanpa pemisah. Target margin 0–99%.
          Jumlah dan harga harus positif.
        </p>
      ) : (
        <div className="hpresult" aria-live="polite">
          HPP per set<h3>{rp(Math.ceil(total / qty))}</h3>
          {[
            ["Produk", rp(goods)],
            ["Biaya tambahan", rp(extras)],
            ["Total modal", rp(total)],
            ["Omzet", rp(revenue)],
            ["Selisih", rp(profit)],
            ["Margin", margin + "%"],
            ["Harga minimum / set untuk " + target + "%", rp(suggested)],
          ].map(([k, val]) => (
            <div key={k} className="hprow">
              <span>{k}</span>
              <b>{val}</b>
            </div>
          ))}
          <p>
            {gap < 0
              ? "Kurangi biaya setidaknya " +
                rp(-gap) +
                " untuk mencapai target."
              : "Sisa biaya yang bisa ditambahkan untuk seluruh pesanan " +
                rp(gap) +
                "."}
          </p>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(summary);
                F("Disalin");
              } catch {
                F("manual");
              }
            }}
          >
            Salin hitungan internal
          </button>
          {copy === "manual" ? (
            <textarea
              readOnly
              rows={8}
              value={summary}
              onFocus={(e) => e.target.select()}
            />
          ) : (
            copy
          )}
        </div>
      )}
      <History
        active={
          valid
            ? {
                title,
                lines,
                d,
                total,
                parts: parts.map(({ name, cost, buy, unit }) => ({
                  name,
                  cost,
                  buy,
                  unit,
                })),
              }
            : null
        }
        restore={(a) => {
          L(a.lines);
          D(a.d);
          T(a.title);
          V((n) => n + 1);
          N("Versi tersimpan dibuka dengan harga saat disimpan.");
          F("");
          window.scrollTo(0, 0);
        }}
      />
      <Quote key={revision} qty={qty} sale={sale} valid={valid} />
    </section>
  );
}
