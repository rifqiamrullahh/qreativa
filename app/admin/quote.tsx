"use client";
import { useState } from "react";

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const blank = { client: "", product: "", detail: "", terms: "", ref: "" };
type QuoteData = typeof blank & { qty: number; sale: number; date: string };
function pdf(image: Uint8Array) {
  // Single A4 page. All offsets are bytes, including the JPEG stream.
  const chunks: Uint8Array[] = [];
  let size = 0;
  const offsets: number[] = [];
  function add(v: string | Uint8Array) {
    const bytes = typeof v === "string" ? new TextEncoder().encode(v) : v;
    chunks.push(bytes);
    size += bytes.length;
  }
  function obj(s: string) {
    offsets.push(size);
    add(offsets.length + " 0 obj\n" + s + "\nendobj\n");
  }
  add("%PDF-1.4\n");
  obj("<< /Type /Catalog /Pages 2 0 R >>");
  obj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img 5 0 R >> >> /Contents 4 0 R >>",
  );
  const paint = "q 595 0 0 842 0 0 cm /Img Do Q\n";
  obj("<< /Length " + paint.length + " >>\nstream\n" + paint + "endstream");
  offsets.push(size);
  add(
    "5 0 obj\n<< /Type /XObject /Subtype /Image /Width 1785 /Height 2526 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      image.length +
      " >>\nstream\n",
  );
  add(image);
  add("\nendstream\nendobj\n");
  const start = size;
  add("xref\n0 6\n0000000000 65535 f \n");
  offsets.forEach((n) => add(String(n).padStart(10, "0") + " 00000 n \n"));
  add("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF\n");
  const out = new Uint8Array(size);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return new Blob([out], { type: "application/pdf" });
}
async function render(q: QuoteData) {
  const logo = new Image();
  logo.src = "/qreativa-square.svg";
  await logo.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1785;
  canvas.height = 2526;
  const c = canvas.getContext("2d")!;
  c.scale(3, 3);
  const navy = "#003d79",
    gold = "#ffba23",
    gray = "#415970";
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function text(
    s: string,
    x: number,
    y: number,
    sz = 11,
    bold = false,
    color = navy,
    right = false,
    w = 510,
  ) {
    c.font = (bold ? "bold " : "") + sz + "px Arial, sans-serif";
    c.fillStyle = color;
    c.textAlign = right ? "right" : "left";
    c.fillText(s, x, y, w);
  }
  function flow(s: string, y: number, sz: number, w: number, bold = false) {
    c.font = (bold ? "bold " : "") + sz + "px Arial, sans-serif";
    for (const row of s.trim().split(/\n/)) {
      let line = "";
      for (const word of row.trim().split(/\s+/)) {
        if (line && c.measureText(line + " " + word).width > w) {
          text(line, 42, y, sz, bold, gray, false, w);
          y += sz + 6;
          line = "";
        }
        if (line) line += " ";
        for (const ch of word) {
          if (c.measureText(line + ch).width > w) {
            text(line, 42, y, sz, bold, gray, false, w);
            line = "";
            y += sz + 6;
          }
          line += ch;
        }
      }
      text(line, 42, y, sz, bold, gray, false, w);
      y += sz + 6;
    }
    return y;
  }
  box(0, 0, 595, 842, "white");
  box(0, 0, 595, 7, navy);
  box(0, 0, 153, 7, gold);
  c.drawImage(logo, 26, 14, 96, 96);
  text("PENAWARAN HARGA", 553, 49, 20, true, navy, true);
  text(q.ref, 553, 69, 11, true, gray, true, 380);
  text("Purwokerto, " + q.date, 553, 87, 10, false, gray, true);
  box(42, 115, 511, 1, "#d9e2ea");
  text("YTH.", 42, 144, 10, true);
  let y = flow(q.client, 166, 14, 510, true) + 10;
  text("Dengan hormat,", 42, y, 11, false, gray);
  text(
    "Berikut penawaran kami untuk kebutuhan acara Anda.",
    42,
    y + 19,
    11,
    false,
    gray,
  );
  y += 41;
  box(42, y, 511, 30, navy);
  text("PAKET", 54, y + 19, 10, true, "white");
  text("JUMLAH", 315, y + 19, 10, true, "white", true);
  text("HARGA / SET", 423, y + 19, 10, true, "white", true);
  text("SUBTOTAL", 540, y + 19, 10, true, "white", true);
  y += 54;
  text(q.product, 54, y, 11, true, navy, false, 180);
  text(
    q.qty.toLocaleString("id-ID") + " set",
    315,
    y,
    11,
    false,
    gray,
    true,
    68,
  );
  text(rp(q.sale), 423, y, 11, false, gray, true, 100);
  text(rp(q.qty * q.sale), 540, y, 11, true, navy, true, 110);
  y += 20;
  box(42, y, 511, 45, "#eff5fb");
  box(42, y, 4, 45, gold);
  text("TOTAL PENAWARAN", 54, y + 28, 11, true);
  text(rp(q.qty * q.sale), 540, y + 29, 17, true, navy, true, 280);
  y += 78;
  text("RINCIAN PAKET", 42, y, 10, true);
  y = flow(q.detail, y + 20, 11, 510) + 12;
  text("KETENTUAN", 42, y, 10, true);
  y = flow(q.terms, y + 20, 11, 510) + 20;
  if (y > 704) throw new RangeError();
  text("Terima kasih atas kesempatan yang diberikan.", 42, y, 11, false, gray);
  text("Hormat kami,", 42, y + 25, 11, false, gray);
  text("Rifqi Amrullah  •  Qreativa", 42, y + 45, 12, true);
  box(42, 779, 511, 1, gold);
  text("Qreativa   /   Purwokerto", 42, 805, 11, true);
  text("WhatsApp   0812 9292 3132", 553, 805, 11, true, navy, true);
  return pdf(
    Uint8Array.from(
      atob(canvas.toDataURL("image/jpeg", 0.94).split(",")[1]),
      (v) => v.charCodeAt(0),
    ),
  );
}
export default function Quote({
  qty,
  sale,
  valid,
}: {
  qty: number;
  sale: number;
  valid: boolean;
}) {
  const [form, set] = useState({
      ...blank,
      ref:
        "QRT-" +
        new Date()
          .toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
          .replaceAll("-", "") +
        "-" +
        Math.random().toString(36).slice(2, 6).toUpperCase(),
    }),
    [msg, M] = useState(""),
    [busy, B] = useState(false);

  const date = new Date().toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "long",
  });
  const labels = {
    client: "Nama penerima / instansi",
    product: "Nama paket untuk pelanggan",
    detail: "Isi dan spesifikasi paket",
    terms: "Ketentuan (ongkir, pajak, masa berlaku, produksi)",
    ref: "Nomor penawaran",
  };
  async function download() {
    B(true);
    M("");
    try {
      const file = await render({ ...form, qty, sale, date });
      const url = URL.createObjectURL(file),
        a = document.createElement("a");
      a.href = url;
      a.download = "Qreativa-" + form.ref.replace(/[^a-z0-9-]/gi, "-") + ".pdf";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      M("PDF dibuat. Periksa dokumen sebelum mengirim.");
    } catch (e) {
      M(
        e instanceof RangeError
          ? "Teks melebihi satu halaman. Ringkas isi atau ketentuan."
          : "PDF gagal dibuat. Periksa koneksi untuk memuat logo dan coba lagi.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <article>
      <h3>Penawaran pelanggan</h3>
      <p>
        Hanya jumlah dan harga jual diambil dari kalkulator. Isian di bawah
        tampil di PDF dan tidak disimpan dalam riwayat. Gunakan nomor yang
        berbeda untuk setiap penawaran.
      </p>
      {(Object.keys(labels) as (keyof typeof blank)[]).map((k) => {
        const props = {
          value: form[k],
          required: true,
          onChange: (e: { target: { value: string } }) => {
            set({ ...form, [k]: e.target.value });
            M("");
          },
        };
        return (
          <label key={k}>
            {labels[k]}
            {k === "detail" || k === "terms" ? (
              <textarea {...props} rows={4} maxLength={450} />
            ) : (
              <input {...props} maxLength={k === "client" ? 110 : 38} />
            )}
          </label>
        );
      })}
      {valid ? (
        <p className="hpnote">
          {date} · {qty} set × {rp(sale)}
          <br />
          <strong>Total {rp(qty * sale)}</strong>
        </p>
      ) : (
        <p>Lengkapi hitungan terlebih dahulu.</p>
      )}
      <button
        disabled={busy || !valid || Object.values(form).some((x) => !x.trim())}
        onClick={download}
      >
        {busy ? "Menyiapkan…" : "Unduh PDF penawaran"}
      </button>
      <p aria-live="polite">{msg}</p>
    </article>
  );
}
