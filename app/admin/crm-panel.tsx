"use client";
import { useEffect, useRef, useState } from "react";
import { db, money } from "../../lib/data";
import {
  Fields,
  Lead,
  clean,
  day,
  exportFile,
  labels,
  logs,
  next,
  parseFile,
  shift,
  stages,
} from "./crm-data";
import PackageReply from "./package-reply";
import "./crm.css";

const empty: Lead = {
  name: "",
  id: "",
  revision: 0,
  details: { stage: "Baru", priority: "B" },
};
const format = (date: string) =>
  date ? date.split("-").reverse().join("/") : "";
function options(list: string[]) {
  return list.map((x) => <option key={x}>{x}</option>);
}
function templates(x: Lead) {
  const { product, segment } = x.details;
  const greeting = x.name.trim() ? `Halo, Tim ${x.name.trim()}.` : "Halo, Bapak/Ibu.";
  const intro = greeting + " Perkenalkan, saya Rifqi dari Qreativa, Purwokerto.";
  const occasion = segment === "Hotel"
    ? "rapat dan seminar di hotel"
    : segment === "Kampus"
      ? "seminar dan lokakarya di kampus"
      : /kesehatan/i.test(segment || "")
        ? "seminar dan pelatihan tenaga kesehatan"
        : "seminar dan acara perusahaan";
  const packages = new Map([
    ["essential", "seminar kit berisi tas dengan logo acara, blok catatan A5, pulpen, dan stiker"],
    ["premium", "seminar kit berisi tas kanvas, botol minum, buku spiral, pulpen, dan kartu ucapan"],
    ["raras", "paket suvenir berisi pouch batik, buku catatan bermotif batik, pulpen, dan kartu ucapan"],
    ["nurse kit", "paket pelatihan berisi pouch, botol minum, buku catatan, pulpen, dan penjepit kartu identitas"],
  ]);
  const example = packages.get(product?.trim().toLowerCase()) ||
    "paket perlengkapan peserta seperti tas, buku catatan, dan pulpen";
  const offer = `Kami membantu menyiapkan perlengkapan untuk ${occasion}. Salah satu pilihannya adalah ${example}.`;
  return [
    `${intro}\n\n${offer} Isi dan desainnya bisa kami sesuaikan dengan kebutuhan serta anggaran penyelenggara.\n\nJika berkenan, boleh saya kirimkan contoh desain dan kisaran harga melalui WhatsApp ini? Terima kasih.`,
    `${intro}\n\n${offer}\n\nBolehkah saya kirimkan contoh desain dan kisaran harganya lewat DM ini sebagai referensi? Terima kasih, ya. 🙏`,
    `${greeting} Terima kasih sudah berkenan melihat katalog Qreativa. Berikut pilihan seminar kit dan suvenir kami.\n\n${location.origin}/katalog\n\nJika ada paket yang menarik, kami bisa bantu menghitung estimasi biaya berdasarkan jumlah peserta.`,
    `${greeting} Saya Rifqi dari Qreativa. Izin menindaklanjuti pesan saya mengenai perlengkapan untuk ${occasion}. Jika masih diperlukan, saya bisa bantu menyiapkan beberapa pilihan sesuai anggaran. Terima kasih atas waktunya.`,
    `${greeting} Saya Rifqi dari Qreativa. Izin menindaklanjuti penawaran yang kami kirimkan sebelumnya. Apakah ada rincian isi paket, biaya, atau waktu produksi yang perlu kami jelaskan lebih lanjut?`,
    `${greeting} Terima kasih atas masukannya mengenai harga. Jika berkenan, boleh kami tahu kisaran anggaran per paket? Kami akan coba menyusun alternatif dengan tetap mengutamakan barang yang paling dibutuhkan.`,
    `${greeting} Saya Rifqi dari Qreativa. Terima kasih atas kepercayaan pada pesanan sebelumnya. Jika ada agenda baru, kami siap membantu menyiapkan perlengkapan acara. Bolehkah saya kirimkan pilihan paket terbaru sebagai referensi?`,
  ];
}
export default function CRM() {
  const [rows, setRows] = useState<Lead[]>([]),
    [draft, setDraft] = useState<Lead | null>(null);
  const [q, Q] = useState(""),
    [segment, S] = useState(""),
    [stage, T] = useState(""),
    [priority, P] = useState(""),
    [view, V] = useState("Semua");
  const [busy, B] = useState(true),
    [msg, M] = useState(""),
    [today, D] = useState(day);
  const [note, N] = useState(""),
    [message, W] = useState(""),
    [template, H] = useState(0);
  const [showPackages, setShowPackages] = useState(false);
  async function run(fn: () => Promise<void>) {
    B(true);
    M("");
    try {
      await fn();
    } catch (e: any) {
      M(
        e.code === "23505"
          ? "Nama atau WhatsApp sudah terdaftar."
          : e.message || "Gagal menyimpan. Periksa jaringan.",
      );
    } finally {
      B(false);
    }
  }
  async function load() {
    const all: Lead[] = [];
    for (let start = 0; ; start += 500) {
      const { data, error } = await db!
        .from("qr_customers")
        .select("id,name,details,revision")
        .order("id")
        .range(start, start + 499);
      if (error) throw error;
      all.push(...data);
      if (data.length < 500) break;
    }
    setRows(all);
  }
  useEffect(() => {
    run(load);
    const t = setInterval(() => D(day()), 60000);
    return () => clearInterval(t);
  }, []);
  function edit(x: Lead | null) {
    setShowPackages(false);
    setDraft(x);
    N("");
    H(0);
    W(x ? templates(x)[0] : "");
    M("");
    window.scrollTo(0, 0);
  }
  const d = draft?.details || {};
  function change(k: string, v: string) {
    if (!draft) return;
    const details = { ...d, [k]: v };
    if (k === "stage" && v !== d.stage) {
      if (v === "Dihubungi" || v === "Penawaran")
        details.due = shift(day(), v === "Dihubungi" ? 3 : 7);
      else details.due = "";
    }
    setDraft({ ...draft, details });
  }
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const savedLead = draft?.id ? rows.find((row) => row.id === draft.id) : undefined;
  async function deleteLead(lead: Lead) {
    const { data, error } = await db!
      .from("qr_customers")
      .delete()
      .eq("id", lead.id)
      .eq("revision", lead.revision)
      .select("id")
      .maybeSingle();
    if (error) throw Error("Gagal menghapus prospek. Periksa koneksi dan izin admin.");
    if (data?.id !== lead.id)
      throw Error("Prospek berubah atau sudah dihapus. Muat ulang halaman.");
    setRows((current) => current.filter((row) => row.id !== lead.id));
    edit(null);
    M(lead.name + " berhasil dihapus.");
  }

  async function save() {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) throw Error("Nama organisasi wajib diisi.");
    const details = clean(d),
      old = rows.find((r) => r.id === draft.id);
    if (
      rows.some(
        (r) =>
          r.id !== draft.id &&
          (r.name.toLowerCase() === name.toLowerCase() ||
            (details.wa && r.details.wa === details.wa)),
      )
    )
      throw Error("Nama atau WhatsApp sudah terdaftar.");
    const event = [
      old
        ? old.details.stage !== d.stage
          ? old.details.stage + " → " + d.stage
          : ""
        : "Prospek baru",
      note.trim(),
      d.due && d.due !== old?.details.due
        ? "Tindak lanjut " + format(d.due)
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
    if (event)
      details.log = JSON.stringify([
        { when: new Date().toISOString(), event },
        ...logs(d),
      ]);
    const table = db!.from("qr_customers");
    const { data, error } = await (
      old
        ? table
            .update({ name, details, revision: old.revision + 1 })
            .eq("id", old.id)
            .eq("revision", old.revision)
        : table.insert({ name, details })
    )
      .select("id,name,details,revision")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw Error("Data berubah. Muat ulang sebelum menyunting lagi.");
    setRows([data, ...rows.filter((r) => r.id !== data.id)]);
    edit(null);
    M(name + " tersimpan.");
  }
  async function upload(file: File) {
    const { records, duplicates } = await parseFile(file, rows);
    if (!records.length) {
      M("Tidak ada data baru. Duplikat dilewati • " + duplicates);
      return;
    }
    if (
      !confirm(
        "Impor " +
          records.length +
          " prospek? Duplikat dilewati • " +
          duplicates,
      )
    )
      return;
    const { error } = await db!.from("qr_customers").insert(records);
    if (error) throw error;
    await load();
    M(records.length + " prospek ditambahkan.");
  }
  const due = (x: Lead) => next(x.details, today);
  const shown = rows
    .filter((x) => {
      const a = x.details,
        t = due(x);
      return (
        (!stage || a.stage === stage) &&
        (!priority || a.priority === priority) &&
        (!segment || a.segment === segment) &&
        (view === "Semua" ||
          (view === "10 awal"
            ? Number(a.rank) > 0 && Number(a.rank) <= 10
            : view === "Terlambat"
              ? t && t < today
              : view === "Hari ini"
                ? t === today
                : view === "Agenda tahunan"
                  ? a.annual && t
                  : t)) &&
        [x.name, a.city, a.pic, a.wa, a.ig, a.email, a.product, a.code, a.notes]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase().replace(/^08/, "628"))
      );
    })
    .sort(
      (a, b) =>
        (view !== "Semua" && view !== "10 awal"
          ? due(a).localeCompare(due(b))
          : 0) ||
        (+a.details.rank || 999) - (+b.details.rank || 999) ||
        (a.details.priority || "").localeCompare(b.details.priority || "") ||
        a.name.localeCompare(b.name),
    );
  const count = (s: string) => rows.filter((x) => x.details.stage === s).length;
  const status = <div role="status">{busy ? "Memproses…" : msg}</div>;
  const blocked = d.stage === "Blokir" || d.stage === "Gagal";
  if (draft)
    return (
      <div className="crm">
        <button onClick={() => edit(null)} disabled={busy}>
          ← Daftar prospek
        </button>
        <div className="sheet">
          <h3>{draft.name || "Tambah prospek"}</h3>
          <div className="formgrid">
            <label>
              Organisasi / unit
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              Tahap
              <select
                value={d.stage}
                onChange={(e) => change("stage", e.target.value)}
              >
                {options(stages)}
              </select>
            </label>
            {[
              "due",
              "annual",
              "value",
              "priority",
              "product",
              "pic",
              "wa",
              "ig",
              "email",
              "city",
              "segment",
              "target",
            ].map((k) => (
              <label key={k}>
                {labels[k]}
                {k === "priority" ? (
                  <select
                    value={d[k]}
                    onChange={(e) => change(k, e.target.value)}
                  >
                    {options(["A", "B", "C"])}
                  </select>
                ) : (
                  <input
                    type={
                      ["due", "annual"].includes(k)
                        ? "date"
                        : k === "wa"
                          ? "tel"
                          : "text"
                    }
                    value={d[k] || ""}
                    onChange={(e) => change(k, e.target.value)}
                  />
                )}
              </label>
            ))}
          </div>
          <p>
            H+3 saat tahap menjadi Dihubungi, H+7 untuk Penawaran. Perubahan
            tahap lain mengosongkan jadwal biasa. Agenda tahunan berulang pada
            tanggal yang sama.
          </p>
          {(d.hold ||
            (draft.id &&
              rows.find((x) => x.id === draft.id)?.details.hold)) && (
            <label>
              <input
                type="checkbox"
                checked={!d.hold}
                onChange={(e) => change("hold", e.target.checked ? "" : "ya")}
              />{" "}
              Nomor yang berbeda sudah saya konfirmasi
            </label>
          )}
          <label>
            Catatan internal
            <textarea
              value={d.notes || ""}
              onChange={(e) => change("notes", e.target.value)}
            />
          </label>
          <label>
            Catat interaksi baru
            <textarea
              placeholder="Contoh • WA dibalas, minta harga untuk 100 peserta"
              value={note}
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <details>
            <summary>Riset & sumber</summary>
            {[
              "proof",
              "phone",
              "check",
              "route",
              "advice",
              "action",
              "researched",
            ].map(
              (k) =>
                d[k] && (
                  <p key={k}>
                    <b>{labels[k]}</b> · {d[k]}
                  </p>
                ),
            )}
            {[...new Set([d.source, d.channel, d.extra, d.evidence])].map(
              (u) =>
                u?.startsWith("https://") && (
                  <a key={u} href={u} target="_blank" rel="noreferrer">
                    {u}
                  </a>
                ),
            )}
          </details>
        </div>
        <div className="sheet">
          <h3>Hubungi prospek</h3>
          {d.advice && <p>{d.advice}</p>}
          {blocked ||
          !draft.id ||
          ["Blokir", "Gagal"].includes(
            rows.find((x) => x.id === draft.id)?.details.stage || "",
          ) ||
          rows.find((x) => x.id === draft.id)?.details.hold !== d.hold ||
          rows.find((x) => x.id === draft.id)?.details.wa !== d.wa ? (
            <p>
              {blocked
                ? "Kontak dinonaktifkan."
                : "Simpan perubahan terlebih dahulu."}
            </p>
          ) : (
            <>
              <div className="reply-switch">
                <button aria-pressed={!showPackages} onClick={() => setShowPackages(false)}>Pesan awal & lainnya</button>
                <button aria-pressed={showPackages} onClick={() => setShowPackages(true)}>Balasan paket</button>
              </div>
              {showPackages ? <PackageReply lead={draft} /> : <>
              <select
                aria-label="Template"
                value={template}
                onChange={(e) => {
                  H(+e.target.value);
                  W(templates(draft)[+e.target.value]);
                }}
              >
                {[
                  "Perkenalan WA",
                  "DM Instagram",
                  "Katalog",
                  "Tindak lanjut",
                  "Cek penawaran",
                  "Keberatan harga",
                  "Pesanan ulang",
                ].map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
              <textarea
                aria-label="Draf pesan"
                rows={5}
                value={message}
                onChange={(e) => W(e.target.value)}
              />
              <div className="bar">
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(message);
                      M("Pesan disalin.");
                    } catch {
                      M("Pilih teks dan salin manual.");
                    }
                  }}
                >
                  Salin
                </button>
                {d.wa && !d.hold && /^628\d+$/.test(d.wa) && (
                  <a
                    className="primary"
                    target="_blank"
                    rel="noreferrer"
                    href={
                      "https://wa.me/" +
                      d.wa +
                      "?text=" +
                      encodeURIComponent(message)
                    }
                  >
                    WhatsApp
                  </a>
                )}
                {d.ig && /^[\w.]+$/.test(d.ig) && (
                  <a
                    href={"https://www.instagram.com/" + d.ig + "/"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Instagram
                  </a>
                )}
                {d.email && (
                  <a
                    href={
                      "mailto:" +
                      encodeURIComponent(d.email) +
                      "?body=" +
                      encodeURIComponent(message)
                    }
                  >
                    Email
                  </a>
                )}
              </div>
              </>}
              <p>
                Pengiriman manual. Setelah mengirim, ubah tahap dan simpan
                interaksi.
              </p>
            </>
          )}
        </div>
        <div className="sheet">
          <h3>Riwayat</h3>
          {!logs(d).length && "Belum ada interaksi."}
          {logs(d).map((l, i) => (
            <p key={i}>
              <b>
                {new Date(l.when).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                WIB
              </b>
              <br />
              {l.event}
            </p>
          ))}
        </div>
        {savedLead && (
          <div className="crm-removal">
            <button type="button" className="remove-lead" disabled={busy}
              onClick={() => deleteDialog.current?.showModal()}>
              Hapus prospek
            </button>
            <dialog ref={deleteDialog} aria-labelledby="delete-title" aria-describedby="delete-description">
              <h3 id="delete-title">Hapus prospek?</h3>
              <p id="delete-description">
                <b>{savedLead.name}</b> beserta seluruh riwayatnya akan dihapus permanen.
                Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="delete-actions">
                <button type="button" onClick={() => deleteDialog.current?.close()}>
                  Batal
                </button>
                <button type="button" className="confirm-delete" disabled={busy}
                  onClick={() => {
                    deleteDialog.current?.close();
                    if (!busy) void run(() => deleteLead(savedLead));
                  }}>
                  Ya, hapus
                </button>
              </div>
            </dialog>
          </div>
        )}
        <div className="savebar">
          {status}
          <button disabled={busy} className="primary" onClick={() => run(save)}>
            Simpan
          </button>
        </div>
      </div>
    );
  return (
    <div className="crm">
      <div className="summary">
        {[
          ["Prospek", rows.length],
          ["Baru", count("Baru")],
          ["Dihubungi", count("Dihubungi")],
          ["Penawaran", count("Penawaran")],
          ["Deal", count("Deal")],
          [
            "Perlu ditindak",
            rows.filter((x) => due(x) && due(x) <= today).length,
          ],
        ].map(([s, n]) => (
          <div key={s}>
            {s}
            <strong>{n}</strong>
          </div>
        ))}
        <div>
          Potensi aktif
          <strong>
            {money(
              rows.reduce(
                (sum, x) =>
                  sum +
                  (["Deal", "Gagal", "Blokir"].includes(x.details.stage)
                    ? 0
                    : Number(x.details.value || 0)),
                0,
              ),
            )}
          </strong>
        </div>
      </div>
      <div className="bar">
        <button className="primary" disabled={busy} onClick={() => edit(empty)}>
          + Prospek
        </button>
        <button disabled={busy} onClick={() => exportFile(rows)}>
          Ekspor CSV
        </button>
        <details>
          <summary>Impor</summary>Gunakan judul kolom dari ekspor CSV. XLSX
          memakai lembar pertama. Duplikat nama atau WhatsApp dilewati.
          <input
            type="file"
            disabled={busy}
            accept=".csv,.xlsx"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) run(() => upload(file));
            }}
          />
        </details>
      </div>
      {status}
      <div className="formgrid">
        <input
          type="search"
          placeholder="Cari nama, kota, WA…"
          aria-label="Cari"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select
          aria-label="Jadwal"
          value={view}
          onChange={(e) => V(e.target.value)}
        >
          {options([
            "Semua",
            "10 awal",
            "Follow-up",
            "Terlambat",
            "Hari ini",
            "Agenda tahunan",
          ])}
        </select>
        <select
          aria-label="Filter tahap"
          value={stage}
          onChange={(e) => T(e.target.value)}
        >
          <option value="">Semua tahap</option>
          {options(stages)}
        </select>
        <select
          aria-label="Filter segmen"
          value={segment}
          onChange={(e) => S(e.target.value)}
        >
          <option value="">Semua segmen</option>
          {options(
            Array.from(
              new Set(rows.map((x) => x.details.segment).filter(Boolean)),
            ).sort(),
          )}
        </select>
        <select
          aria-label="Filter prioritas"
          value={priority}
          onChange={(e) => P(e.target.value)}
        >
          <option value="">Prioritas</option>
          {options(["A", "B", "C"])}
        </select>
      </div>
      <p>
        {shown.length} hasil · {format(today)} WIB
      </p>
      <div className="leads">
        {shown.map((x) => (
          <button key={x.id} className="lead" onClick={() => edit(x)}>
            <span>
              {x.details.stage} · {x.details.priority}{" "}
              {x.details.rank && "★ " + x.details.rank}
            </span>
            <b>{x.name}</b>
            {[x.details.city, x.details.segment].filter(Boolean).join(" · ")}
            <br />
            {[
              x.details.product,
              x.details.hold ? "Cek WA" : x.details.wa ? "WA" : "",
              x.details.ig ? "IG" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
            {due(x) && (
              <strong>
                {due(x) < today
                  ? "Terlambat"
                  : due(x) === today
                    ? "Hari ini"
                    : "Jadwal"}{" "}
                · {format(due(x))}
              </strong>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
