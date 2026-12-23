import { useEffect, useState } from "react";
import type { Lead } from "./crm-data";
import { packages } from "./replies";

export default function PackageReply({ lead }: { lead: Lead }) {
  const { product, segment, ig, wa, hold } = lead.details;
  const [index, select] = useState(() => Math.max(0, packages.findIndex(
    p => p.name.toLowerCase() === product?.trim().toLowerCase()
  )));
  const [drafts, setDrafts] = useState(() => packages.map(p =>
    segment === "Hotel" ? p.reply : p.reply.replace("rapat atau seminar di hotel", "rapat atau seminar")
  ));
  const [file, setFile] = useState<File | null>(null);
  const [feedback, notify] = useState("");
  const { name } = packages[index];
  const message = drafts[index];
  const filename = "Qreativa-" + name.replaceAll(" ", "-") + ".jpg";
  const path = "/paket/" + filename;
  const withLink = message.trim() + "\n\nContoh desain " + name + "\n" + location.origin + path;
  const validIg = ig && /^[\w.]+$/.test(ig);
  const validWa = !hold && /^628\d+$/.test(wa);

  useEffect(() => {
    const controller = new AbortController();
    setFile(null);
    notify("");
    fetch(path, { signal: controller.signal })
      .then(async res => {
        const blob = await res.blob();
        if (!res.ok || blob.type !== "image/jpeg") throw Error();
        if (!controller.signal.aborted) {
          setFile(new File([blob], filename, { type: blob.type }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) notify("Gambar belum termuat. Periksa koneksi atau gunakan tautan.");
      });
    return () => controller.abort();
  }, [path, filename]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Tersalin. Tempel di percakapan yang dituju.");
    } catch {
      notify("Tekan lama teks balasan untuk menyalin secara manual.");
    }
  }
  async function share() {
    if (!file || file.name !== filename) return;
    try {
      const payload = { files: [file], text: message };
      if (!navigator.share || !navigator.canShare?.(payload)) {
        notify("Browser ini belum mendukung berbagi gambar. Unduh gambar dan salin teks di bawah.");
        return;
      }
      await navigator.share(payload);
      notify("Periksa percakapan. Jika teks tidak ikut, gunakan Salin teks.");
    } catch (error) {
      if ((error as Error).name !== "AbortError") notify("Gunakan Unduh gambar dan Salin teks.");
    }
  }

  return (
    <div className="package-reply">
      <label>Pilih paket
        <select value={index} onChange={e => select(Number(e.target.value))}>
          {packages.map((p,i) => <option value={i} key={p.name}>{p.name}</option>)}
        </select>
      </label>
      <div className="package-body">
        <a href={path} target="_blank" rel="noreferrer" aria-label="Perbesar gambar">
          <img src={path} width="1080" height="1350" alt={"Contoh desain dan harga " + name} />
        </a>
        <label>Balasan untuk {lead.name}
          <textarea rows={9} value={message} onChange={e => {
            const value = e.target.value;
            setDrafts(current => current.map((text,i) => i === index ? value : text));
          }} />
        </label>
      </div>
      <button className="primary" disabled={file?.name !== filename} onClick={share}>
        Bagikan gambar & teks
      </button>
      <p>Pilih WhatsApp atau Instagram di menu HP, lalu pilih penerima. Beberapa aplikasi hanya menerima gambar.</p>
      <div className="bar">
        <a href={path} download={filename}>Unduh gambar</a>
        <button onClick={() => copy(message)}>Salin teks</button>
        <button onClick={() => copy(withLink)}>Salin teks + tautan</button>
      </div>
      <div role="status">{feedback}</div>
      {hold && <p>Nomor WhatsApp perlu dikonfirmasi sebelum digunakan.</p>}
      {validWa && <a target="_blank" rel="noreferrer" href={"https://wa.me/" + wa + "?text=" + encodeURIComponent(withLink)}>
        WhatsApp · teks + tautan gambar
      </a>}
      {validIg && <div>
        <a href={"https://ig.me/m/" + ig} target="_blank" rel="noreferrer" onClick={() => copy(withLink)}>
          Salin & buka DM Instagram
        </a>
        <a href={"https://www.instagram.com/" + ig + "/"} target="_blank" rel="noreferrer">@{ig}</a>
        <p>Tempel pesan di DM. Jika DM tidak terbuka, ketuk profil lalu pilih Pesan.</p>
      </div>}
    </div>
  );
}
