import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QREATIVA — Katalog & Kontak",
  description: "Seminar kit, merchandise custom, corporate gift dan suvenir. Jelajahi katalog dan hubungi QREATIVA.",
  alternates: { canonical: "/bio" },
};

const links = [
  { title: "Katalog produk", subtitle: "Lihat koleksi dan estimasi harga paket", href: "/Katalog_QREATIVA.pdf", icon: "catalog", featured: true },
  { title: "WhatsApp Business", subtitle: "Konsultasi kebutuhan & minta penawaran", href: "https://wa.me/6281292923132?text=" + encodeURIComponent("Halo Qreativa, saya ingin konsultasi kebutuhan merchandise/seminar kit."), icon: "chat" },
  { title: "Website QREATIVA", subtitle: "Kenali layanan dan paket kami", href: "/", icon: "website" },
  { title: "Instagram", subtitle: "@qreativa.idn", href: "https://www.instagram.com/qreativa.idn/", icon: "instagram" },
];

function LinkIcon({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "catalog" ? <><path d="M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-2h5z"/></> : kind === "chat" ? <><path d="M20 11.5a8 8 0 0 1-8 8 8.3 8.3 0 0 1-3.5-.8L4 20l1.2-4.5A8 8 0 1 1 20 11.5Z"/><path d="M8.8 8.8c.5 3.5 2.2 5.2 5.7 5.7l1.1-1.4-2.1-1-1 .7-1.9-1.9.7-1-1-2.1z"/></> : kind === "website" ? <><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5"/><path d="M3.5 12h17"/></> : <><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.7"/><path d="M17 7h.01"/></>}
    </svg>
  );
}

export default function BioPage() {
  return (
    <main className="qbio">
      <div className="qbio-panel">
        <div className="qbio-logo"><img src="/q-mark.svg" width="76" height="76" alt="Logo QREATIVA" /></div>
        <h1>QREATIVA</h1>
        <p className="qbio-copy">Merchandise custom · Seminar kit · Corporate gift</p>
        <p className="qbio-tag">Kreatif untuk Bisnis Bertumbuh.</p>
        <div className="qbio-links" aria-label="Katalog dan kontak Qreativa">
          {links.map(link => (
            <a className={"qbio-link" + (link.featured ? " qbio-featured" : "")} key={link.title} href={link.href}>
              <span className="qbio-icon"><LinkIcon kind={link.icon} /></span>
              <span className="qbio-label"><strong>{link.title}</strong><span>{link.subtitle}</span></span>
            </a>
          ))}
        </div>
        <p className="qbio-location">Purwokerto · Melayani seluruh Indonesia</p>
      </div>
      <style>{`
        .qbio{min-height:100svh;background:radial-gradient(ellipse at 50% 0%,#174d7f 0%,#08315c 35%,#062747 78%);color:white;display:flex;justify-content:center;align-items:center;padding:32px 18px;font-family:"DM Sans Variable",sans-serif}
        .qbio-panel{width:min(100%,440px);text-align:center}
        .qbio-logo{display:grid;place-items:center;background:#fff;width:100px;height:100px;border-radius:29px;margin:0 auto 21px;box-shadow:0 12px 35px #041b3533}
        .qbio-logo img{width:76px;height:76px}
        .qbio h1{font-size:34px;letter-spacing:-1.6px;line-height:1.15;margin:0 0 10px;color:#fff;font-weight:800}
        .qbio-copy{font-size:15px;line-height:1.5;color:#e3ebf5;margin:0;max-width:350px;margin-inline:auto}
        .qbio-tag{font-size:15px;color:#f4c45e;margin:8px 0 28px}
        .qbio-links{display:grid;gap:12px}
        .qbio-link{display:flex;align-items:center;gap:15px;min-height:78px;padding:14px 17px;background:#f8fafc;border-radius:18px;border:1px solid #fff8;color:#08294c;text-align:left;box-shadow:0 4px 12px #021a3229;transition:transform .18s,background .18s}
        .qbio-link:hover{transform:translateY(-2px);background:#fff}
        .qbio-link:active{transform:translateY(0)}
        .qbio-featured{background:#ffbe37;border-color:#ffbe37;color:#08294c}
        .qbio-featured:hover{background:#ffd06b}
        .qbio-icon{width:43px;height:43px;flex:none;display:grid;place-items:center;background:#e8eff7;color:#003d79;border-radius:13px}
        .qbio-featured .qbio-icon{background:#fff2cd;color:#08294c}
        .qbio-label{display:grid;gap:2px;min-width:0}
        .qbio-label strong{font-size:17px;line-height:1.25;font-weight:750}
        .qbio-label span{font-size:13.5px;line-height:1.4;font-weight:400;color:#41546a}
        .qbio-featured .qbio-label span{color:#263e55}
        .qbio-link:focus-visible{outline:3px solid #ffda78;outline-offset:4px}
        .qbio-location{margin:24px 0 0;color:#d2deec;font-size:14px}
        @media(max-width:360px){.qbio{padding:24px 12px}.qbio-link{gap:10px;padding:14px 12px}.qbio-icon{width:38px;height:38px}.qbio h1{font-size:30px}}
      `}</style>
    </main>
  );
}
