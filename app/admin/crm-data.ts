import Papa from "papaparse";
export type Fields = Record<string, string>;
export type Log = { when: string; event: string };
export type Lead = {
  id: string;
  name: string;
  revision: number;
  details: Fields;
};
export const stages = [
  "Baru",
  "Dihubungi",
  "Merespons",
  "Potensial",
  "Penawaran",
  "Negosiasi",
  "Deal",
  "Gagal",
  "Blokir",
];
export const labels: Fields = {
  name: "Organisasi / unit",
  city: "Wilayah",
  segment: "Segmen",
  priority: "Prioritas",
  product: "Usulan paket",
  pic: "Kontak publik",
  target: "Bagian tujuan (usulan)",
  wa: "Nomor WA",
  ig: "Instagram",
  email: "Email publik",
  phone: "Telepon publik",
  stage: "Tahap",
  value: "Estimasi (Rp)",
  due: "Tanggal tindak lanjut",
  annual: "Agenda tahunan",
  notes: "Catatan",
  opener: "Pesan pembuka",
  source: "Sumber kontak",
  channel: "Sumber kanal",
  extra: "Sumber tambahan kanal",
  proof: "Bukti publik",
  advice: "Catatan penggunaan",
  code: "ID",
  rank: "Urutan awal",
  hold: "WA ditahan",
  check: "Dasar pengecekan",
  route: "Jalur",
  evidence: "Bukti tambahan",
  action: "Langkah awal",
  researched: "Tanggal riset",
};
export const day = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  );
export function shift(date: string, n: number) {
  const d = new Date(date + "T00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function next(d: Fields, today: string) {
  if (["Blokir", "Gagal"].includes(d.stage)) return "";
  let a = d.annual ? today.slice(0, 4) + d.annual.slice(4) : "";
  if (a && a < today) a = Number(today.slice(0, 4)) + 1 + a.slice(4);
  return [a, d.due].filter(Boolean).sort()[0] || "";
}
export function clean(input: Fields) {
  const d = { ...input };
  d.wa = (d.wa || "").replace(/\D/g, "").replace(/^0?8/, "628");
  d.ig = (d.ig || "").replace(/^@/, "");
  if (d.wa && !/^628\d{7,12}$/.test(d.wa))
    throw Error("Periksa nomor WhatsApp Indonesia.");
  if (d.ig && !/^[a-zA-Z0-9_.]{1,30}$/.test(d.ig))
    throw Error("Isi nama akun Instagram tanpa URL.");
  if (!stages.includes(d.stage)) throw Error("Tahap tidak dikenal.");
  if (d.value && !/^\d{1,15}$/.test(d.value))
    throw Error("Gunakan angka rupiah tanpa pemisah.");
  for (const v of [d.due, d.annual])
    if (v && (!/^\d{4}-\d\d-\d\d$/.test(v) || shift(v, 0) !== v))
      throw Error("Tanggal harus YYYY-MM-DD.");
  return d;
}
export function exportFile(rows: Lead[]) {
  const csv = Papa.unparse(
    [
      [...Object.values(labels), "Riwayat JSON"],
      ...rows.map((x) => [
        ...Object.keys(labels).map((k) =>
          k === "name" ? x.name : x.details[k] || "",
        ),
        JSON.stringify(logs(x.details)),
      ]),
    ],
    { escapeFormulae: true },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "Qreativa-CRM-" + day() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function logs(d: Fields): Log[] {
  return d.log ? JSON.parse(d.log) : [];
}
export async function parseFile(file: File, rows: Lead[]) {
  if (file.size > 5000000) throw Error("Batas file 5 MB.");
  let table: unknown[][];
  if (/\.xlsx$/i.test(file.name))
    table = await (await import("read-excel-file/browser")).readSheet(file);
  else {
    const p = Papa.parse<string[]>(await file.text(), {
      skipEmptyLines: "greedy",
    });
    if (p.errors.some((e) => e.type === "Quotes"))
      throw Error("Format CSV rusak.");
    table = p.data;
  }
  const [head, ...body] = table,
    keys = (head || []).map((x) => String(x).trim());
  if (!keys.includes(labels.name))
    throw Error("Gunakan kolom Organisasi / unit sesuai ekspor CSV.");
  const names = new Set(rows.map((x) => x.name.trim().toLowerCase())),
    phones = new Set(rows.map((x) => x.details.wa));
  const records = [];
  let duplicates = 0;
  for (const [i, row] of body.entries()) {
    const get = (key: string) => {
      const v = row[keys.indexOf(key)];
      return v instanceof Date
        ? v.toISOString().slice(0, 10)
        : String(v ?? "").trim();
    };
    const d: Fields = Object.fromEntries(
      Object.entries(labels).map(([k, v]) => [k, get(v)]),
    );
    const name = d.name;
    delete d.name;
    if (!name) continue;
    if (!d.stage || d.stage === "Tahan") d.stage = "Baru";
    if (!d.priority) d.priority = "B";
    if (d.wa && keys.includes("Tautan WA") && !get("Tautan WA")) d.hold = "ya";
    try {
      const data = clean(d);
      if (names.has(name.toLowerCase()) || (data.wa && phones.has(data.wa))) {
        duplicates++;
        continue;
      }
      const l = get("Riwayat JSON");
      if (l) {
        const a = JSON.parse(l);
        if (
          !Array.isArray(a) ||
          a.some(
            (t) => typeof t?.event !== "string" || typeof t?.when !== "string",
          )
        )
          throw Error("Riwayat tidak valid.");
        data.log = l;
      }
      names.add(name.toLowerCase());
      phones.add(data.wa);
      records.push({ name, details: data });
    } catch (e) {
      throw Error("Baris " + (i + 2) + " • " + (e as Error).message);
    }
  }
  return { records, duplicates };
}
