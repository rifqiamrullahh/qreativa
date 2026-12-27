import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Plus,
  Palette,
  PackageCheck,
  Wallet,
  Leaf,
} from "lucide-react";
import sanitize from "sanitize-html";
import { base, getContent } from "../../lib/content";
import { Row, asset, slugify, money } from "../../lib/data";
import { quote } from "../../lib/price.mjs";
import {
  PackageOptions,
  Header,
  Chat,
  Catalog,
  Cards,
  Detail,
  Planner,
  Share,
} from "../widgets";
import styles from "./hero.module.css";
import Analytics from "../analytics";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
const pages: Record<string, string> = {
  "": "Seminar Kit & Merchandise Custom Purwokerto",
  katalog: "Katalog",
  blog: "Inspirasi",
  tentang: "Tentang Kami",
  kalkulator: "Kalkulator Anggaran",
  kategori: "Kategori",
  privasi: "Privasi",
};
async function resolve({ params }: Props) {
  const path = (await params).path || [],
    [page = "", slug] = path,
    all = await getContent(),
    group = (k: string) => all.filter((x) => x.kind === k);
  const s = group("situs")[0],
    products = group("produk"),
    posts = group("artikel").sort(
      (a, b) => Date.parse(b.published_at) - Date.parse(a.published_at),
    ),
    item = slug
      ? (page === "katalog" ? products : page === "blog" ? posts : []).find(
          (x) => x.slug === slug,
        )
      : undefined;
  if (
    !s ||
    !Object.hasOwn(pages, page) ||
    path.length > 2 ||
    (page === "kategori"
      ? !products.some((p) => slugify(p.category) === slug)
      : slug && !item)
  )
    notFound();
  return { page, slug, s, products, posts, item, group, path };
}
export async function generateMetadata(props: Props) {
  const { item, s, page, path, slug, products } = await resolve(props);
  const category = products.find((p) => slugify(p.category || "") === slug)?.category;
  const sections: Record<string, {title: string; description: string}> = {
    "": {title: "Seminar Kit & Merchandise Custom Purwokerto", description: s.meta || s.description},
    katalog: {title: "Katalog Seminar Kit, Souvenir & Merchandise Custom", description: "Lihat paket seminar kit, suvenir batik, hadiah perusahaan, dan kit pelatihan kesehatan. Pilih isi, anggaran, logo dan tambahan kaos bersablon."},
    blog: {title: "Panduan Seminar Kit, Merchandise & Pengadaan", description: "Inspirasi produk, cara menghitung anggaran seminar kit, pemilihan merchandise custom, dan ide pengadaan untuk perusahaan serta instansi."},
    tentang: {title: "Tentang Qreativa – Vendor Merchandise & Seminar Kit", description: "Qreativa membantu perusahaan, instansi, sekolah dan penyelenggara acara memilih merchandise custom sesuai anggaran, dari desain hingga pengiriman."},
    kalkulator: {title: "Kalkulator Anggaran Seminar Kit & Merchandise", description: "Hitung anggaran seminar kit per peserta dan bandingkan pilihan paket serta tambahan kaos custom sebelum meminta penawaran."},
    kategori: {title: "Katalog " + (category || slug || "Merchandise") + " Custom", description: "Jelajahi koleksi " + (category || slug || "merchandise") + " Qreativa untuk seminar, pelatihan, acara dan kebutuhan pengadaan perusahaan."},
    privasi: {title: "Kebijakan Privasi", description: "Informasi penggunaan data, konsultasi WhatsApp dan pengaturan analitik website Qreativa."},
  };
  const title = (item?.seo || (item ? item.title + (page === "katalog" ? " – Seminar Kit Custom" : "") : sections[page].title)) + " | " + s.title;
  const description = item?.meta || item?.description || sections[page].description;
  const canonical = new URL("/" + path.join("/"), base).toString();
  const image = asset(item?.image || s.image);
  const images = image ? [new URL(image, base).toString()] : [];
  return {
    title,
    description,
    alternates: { canonical },
    icons: { icon: asset(s.icon) || "/q-mark.svg", apple: "/qreativa-180.png" },
    openGraph: { title, description, images, url: canonical, siteName: s.title, locale: "id_ID", type: page === "blog" && item ? "article" as const : "website" as const },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}
function ProcurementNotice({ wide = false }: { wide?: boolean }) {
  const platforms = [
    "e-Katalog INAPROC",
    "SIPLah",
    "PaDi UMKM",
    "Platform pengadaan lainnya",
  ];
  return (
    <section
      aria-label="Platform pengadaan"
      className={`procurement-notice${wide ? " wrap" : ""}`}
    >
      <h2>Tersedia di platform pengadaan</h2>
      <ul className="procurement-platforms">
        {platforms.map((platform) => (
          <li key={platform}>{platform}</li>
        ))}
      </ul>
    </section>
  );
}
function Articles({ list }: { list: Row[] }) {
  return (
    <div className="articles">
      {list.map((a) => (
        <a key={a.slug} href={"/blog/" + a.slug}>
          <img loading="lazy" src={asset(a.image)} alt={a.title} />
          <small>{a.category}</small>
          <h3>{a.title}</h3>
          <p>{a.description}</p>
        </a>
      ))}
    </div>
  );
}
function jsonld(data: any) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export default async function Page(props: Props) {
  const { page, s, products, posts, group, slug, item, path } = await resolve(props);
  const featured = products.filter((p) => p.featured),
    hero = products.find((p) => p.image === s.image),
    heritage = products.find((p) => p.category === "Heritage"),
    gallery = group("galeri"),
    reviews = group("ulasan");
  const categories = group("kategori").filter((x) =>
    products.some((p) => p.category === x.title),
  );
  const crumbs = page
    ? [
        { "@type": "ListItem", position: 1, name: "Beranda", item: base },
        {
          "@type": "ListItem",
          position: 2,
          name: page === "kategori" ? "Katalog" : pages[page],
          item: base + "/" + (page === "kategori" ? "katalog" : page),
        },
        ...(slug
          ? [
              {
                "@type": "ListItem",
                position: 3,
                name: item?.title || slug,
                item: base + "/" + path.join("/"),
              },
            ]
          : []),
      ]
    : [];
  const article =
    item && page === "blog"
      ? sanitize(item.body || "", {
          allowedTags: [...sanitize.defaults.allowedTags, "img", "u"],
          allowedAttributes: {
            a: ["href"],
            img: ["src", "alt"],
            th: ["colspan"],
            td: ["colspan"],
          },
          allowedSchemes: ["https", "mailto"],
          allowProtocolRelative: false,
        })
      : "";
  const toc = [...article.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) =>
    m[1].replace(/<[^>]*>/g, ""),
  );
  let index = 0;
  return (
    <PackageOptions>
      <Header s={s} page={page} />
      <main>
        {page &&
          jsonld({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: crumbs,
          })}
        {page === "" && (
          <>
            {jsonld({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": base + "/#organization",
              name: s.title,
              url: base + "/",
              logo: new URL(asset(s.logo) || "/q-mark.svg", base).toString(),
              description: s.description,
              telephone: s.phone ? "+" + String(s.phone).replace(/^0/, "62").replace(/\D/g, "") : undefined,
              contactPoint: s.phone ? { "@type": "ContactPoint", telephone: "+" + String(s.phone).replace(/^0/, "62").replace(/\D/g, ""), contactType: "customer service", availableLanguage: "Indonesian", areaServed: "ID" } : undefined,
              sameAs: [s.instagram, s.tiktok].filter((url) => typeof url === "string" && /^https:\/\//.test(url)),
            })}
            {jsonld({ "@context": "https://schema.org", "@type": "WebSite", "@id": base + "/#website", name: s.title, url: base + "/", inLanguage: "id-ID", publisher: { "@id": base + "/#organization" } })}
            {s.banner && <div className="banner">{s.banner}</div>}
            <section className={"wrap " + styles.hero}>
              <div>
                <div className={styles.kicker}>
                  <i /> MERCHANDISE & CORPORATE GIFT
                </div>
                <h1>
                  {s.headline.split(" ").slice(0, -1).join(" ")}{" "}
                  <em>{s.headline.split(" ").at(-1)}</em>
                </h1>
                <p>{s.description}</p>
                <div className="actions">
                  <a className="btn" href="/katalog">
                    Jelajahi Katalog <ArrowRight size={19} />
                  </a>
                  <Chat s={s} styleName="btn outline" label="WhatsApp" />
                </div>
                <div className={styles.checks}>
                  {["Custom logo", "Sesuai budget", "Kirim nasional"].map(
                    (x) => (
                      <span key={x}>
                        <Check size={15} />
                        {x}
                      </span>
                    ),
                  )}
                </div>
              </div>
              <a
                className={styles.photo}
                href={hero ? "/katalog/" + hero.slug : "/katalog"}
              >
                <img
                  src={asset(s.image)}
                  alt={hero?.title || "Koleksi QREATIVA"}
                  fetchPriority="high"
                />
                <span>
                  {hero?.title || "Koleksi"}
                  <ArrowUpRight size={18} />
                </span>
              </a>
            </section>
            <ProcurementNotice wide />
            <section className="soft">
              <div className="wrap pad">
                <div className="heading">
                  <div>
                    <b className="eyebrow">KOLEKSI QREATIVA</b>
                    <h2>Paket unggulan</h2>
                  </div>
                  <a href="/katalog">
                    Semua produk <ArrowRight size={17} />
                  </a>
                </div>
                <Cards
                  products={featured.length ? featured : products.slice(0, 4)}
                  s={s}
                />
                <div className="chips">
                  {categories.map((x) => (
                    <a key={x.slug} href={"/kategori/" + slugify(x.title)}>
                      {x.title}
                      <ArrowUpRight size={16} />
                    </a>
                  ))}
                </div>
              </div>
            </section>
            <Planner s={s} products={products} />
            {heritage && (
              <section className="wrap split">
                <img
                  className="mainpic"
                  src={asset(heritage.image)}
                  loading="lazy"
                  alt={heritage.title}
                />
                <div>
                  <b className="eyebrow">HERITAGE COLLECTION</b>
                  <h2>Sentuhan batik untuk tamu istimewa.</h2>
                  <p>
                    Padukan motif kain dengan sampul buku dan kartu ucapan. Kami
                    bantu memilih warna yang cocok dengan identitas acara Anda.
                  </p>
                  <a className="btn" href="/kategori/heritage">
                    Lihat koleksi batik <ArrowRight />
                  </a>
                </div>
              </section>
            )}
            <section className="soft">
              <div className="wrap pad">
                <h2>Mengapa QREATIVA?</h2>
                <div className="grid">
                  {[Wallet, Palette, PackageCheck, Leaf].map((Icon, i) => (
                    <div key={i}>
                      <Icon color="var(--blue)" size={30} />
                      <h3>
                        {
                          [
                            "Sesuai anggaran",
                            "Desain personal",
                            "Satu pintu",
                            "Sentuhan lokal",
                          ][i]
                        }
                      </h3>
                      <p>
                        {
                          [
                            "Pilih isi sesuai batas biaya per peserta.",
                            "Tinjau tampilan logo sebelum produksi.",
                            "Kami koordinasikan barang, cetak, dan pengiriman.",
                            "Pilih opsi batik untuk suvenir khas acara Anda.",
                          ][i]
                        }
                      </p>
                    </div>
                  ))}
                </div>
                <h3>Cara pemesanan</h3>
                <div className="steps">
                  {[
                    "Konsultasi",
                    "Pilih produk",
                    "Setujui desain",
                    "Produksi",
                    "Pengiriman",
                  ].map((x, i) => (
                    <span key={i}>
                      0{i + 1} &nbsp; {x}
                    </span>
                  ))}
                </div>
              </div>
            </section>
            {!!gallery.length && (
              <section className="wrap pad">
                <h2>Galeri acara</h2>
                <div className="grid">
                  {gallery.map((x) => (
                    <div key={x.slug}>
                      <img src={asset(x.image)} alt={x.title} />
                      <h3>{x.title}</h3>
                      {x.photo} · {x.description}
                    </div>
                  ))}
                </div>
              </section>
            )}
            {!!reviews.length && (
              <section className="wrap pad">
                <h2>Kata pelanggan</h2>
                {reviews.map((x) => (
                  <blockquote key={x.slug}>
                    {x.description} — {x.title}
                  </blockquote>
                ))}
              </section>
            )}
            {!!posts.length && (
              <section className="wrap pad">
                <div className="heading">
                  <h2>Inspirasi acara</h2>
                  <a href="/blog">
                    Semua artikel <ArrowRight size={17} />
                  </a>
                </div>
                <Articles list={posts.slice(0, 3)} />
              </section>
            )}
            <section id="faq" className="wrap pad faq">
              <h2>Pertanyaan umum</h2>
              {group("faq").map((x) => (
                <details key={x.slug}>
                  <summary>
                    {x.title}
                    <Plus size={20} />
                  </summary>
                  <p>{x.description}</p>
                </details>
              ))}
            </section>
          </>
        )}
        {page === "kalkulator" && <Planner products={products} s={s} />}
        {(page === "katalog" || page === "kategori") && !item && (
          <section className="wrap pad">
            <b className="eyebrow">KOLEKSI QREATIVA</b>
            <h1>Katalog produk</h1>
            <p>
              Harga per unit mengikuti jumlah acuan. Foto ilustrasi dapat
              berbeda dari produk akhir.
            </p>
            <ProcurementNotice />
            {s.pdf && <a href={asset(s.pdf)}>Unduh katalog PDF ↗</a>}
            <Catalog products={products} initial={slug} s={s} />
          </section>
        )}
        {page === "katalog" && item && (
          <>
            {jsonld({
              "@context": "https://schema.org",
              "@type": "Product",
              name: item.title,
              image: new URL(item.image, base),
              description: item.description,
              sku: item.sku,
              url: new URL("/katalog/" + item.slug, base).toString(),
              brand: { "@type": "Brand", name: s.title },
              ...(Number(item.qty) > 0 && quote(item, Number(item.qty)) ? {
                offers: {
                  "@type": "Offer",
                  price: quote(item, Number(item.qty)),
                  priceCurrency: "IDR",
                  url: new URL("/katalog/" + item.slug, base).toString(),
                  eligibleQuantity: { "@type": "QuantitativeValue", minValue: Number(item.qty), unitText: "paket" },
                  description: "Harga acuan per paket untuk " + item.qty + " unit. Konfirmasi harga dan ongkir akhir.",
                  seller: { "@type": "Organization", "@id": base + "/#organization", name: s.title },
                },
              } : {}),
            })}
            <Detail p={item} s={s} />
            <ProcurementNotice wide />
            <section className="wrap pad">
              <h2>Pilihan lainnya</h2>
              <Cards picker={item.type !== "Paket"}
                s={s}
                products={products.filter((x) => x !== item).slice(0, 4)}
              />
            </section>
          </>
        )}
        {page === "blog" && !item && (
          <section className="wrap pad">
            <h1>Inspirasi acara</h1>
            <Articles list={posts} />
          </section>
        )}
        {page === "blog" && item && (
          <>
            {jsonld({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: item.title,
              image: new URL(item.image, base),
              datePublished: item.published_at,
              description: item.description,
              mainEntityOfPage: new URL("/blog/" + item.slug, base).toString(),
              inLanguage: "id-ID",
              author: { "@type": item.author && !/qreativa|tim/i.test(item.author) ? "Person" : "Organization", name: item.author || s.title },
              publisher: { "@type": "Organization", "@id": base + "/#organization", name: s.title },
            })}
            <article className="wrap prose pad">
              <a href="/blog">Inspirasi / {item.category}</a>
              <h1>{item.title}</h1>
              <p>
                {item.author} ·{" "}
                {new Date(item.published_at).toLocaleDateString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                · {Math.max(1, Math.ceil(article.split(/\s+/).length / 200))}{" "}
                menit baca
              </p>
              <img
                className="mainpic"
                src={asset(item.image)}
                alt={item.title}
              />
              {toc.length > 2 && (
                <ol>
                  {toc.map((x, i) => (
                    <li key={i}>
                      <a href={"#bagian" + i}>{x}</a>
                    </li>
                  ))}
                </ol>
              )}
              <div
                dangerouslySetInnerHTML={{
                  __html: article.replace(
                    /<h2>/g,
                    () => '<h2 id="bagian' + index++ + '">',
                  ),
                }}
              />
              <div className="actions">
                <Share />
                <Chat
                  s={s}
                  label="Diskusi artikel"
                  msg={"Halo, saya ingin konsultasi terkait " + item.title}
                />
              </div>
            </article>
            <section className="wrap pad">
              <Cards
                products={products.filter((p) => p.slug === item.related)}
                s={s}
              />
              <h2>Artikel lainnya</h2>
              <Articles list={posts.filter((x) => x !== item).slice(0, 3)} />
            </section>
          </>
        )}
        {page === "tentang" && (
          <section className="wrap split">
            <div>
              <h1>Tentang {s.title}</h1>
              <p>
                {s.about ||
                  "QREATIVA by HQ membantu perusahaan, lembaga pelatihan dan komunitas mengadakan merchandise dari Purwokerto untuk acara di seluruh Indonesia. Kami memilih produk sesuai anggaran, menyiapkan desain, dan mengoordinasikan pengiriman."}
              </p>
              <p>{s.city}</p>
              <Chat s={s} />
            </div>
            <img className="mainpic" src={asset(s.image)} alt={s.title} />
          </section>
        )}
        {page === "privasi" && (
          <section className="wrap prose pad">
            <h1>Privasi</h1>
            <p>
              Kami mencatat halaman yang dilihat serta klik WhatsApp untuk
              mengevaluasi katalog. Pencatatan ini tidak menyimpan isi pesan.
              Tombol WhatsApp membuka aplikasi pihak ketiga. Anda dapat meninjau
              pesan sebelum mengirimnya. Jika Google Analytics diaktifkan, kami
              hanya memuatnya setelah persetujuan Anda untuk mengukur kunjungan
              halaman dan klik konsultasi. Google Analytics dapat menggunakan
              cookie untuk mengenali kunjungan serta informasi teknis perangkat dan browser. Anda dapat mengubah pilihan kapan saja
              di halaman ini. Isi pesan WhatsApp, nomor pelanggan, dan nilai
              formulir tidak dikirim melalui pelacakan khusus kami.
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer"> Cara Google menggunakan data dari situs mitra.</a>
            </p>
            <p>
              Informasi yang Anda kirim digunakan untuk menyiapkan penawaran dan
              mengurus pesanan. Untuk pertanyaan atau permintaan penghapusan
              data, hubungi kami melalui WhatsApp.
            </p>
          </section>
        )}
      </main>
      <footer>
        <div className="wrap pad">
          <div className="heading">
            <h2>Sudah punya rencana acara?</h2>
            <Chat s={s} styleName="btn gold" label="Konsultasi WhatsApp" />
          </div>
          <div className="bottom">
            <div>
              {s.logo ? <strong>{s.title} by HQ</strong> : (
                <a className="signature" href="/"><img src="/QREATIVA-white.svg" alt={s.title} />by HQ</a>
              )}
              <p>{s.tagline}</p>
              {s.city}
            </div>
            <div>
              <a href="/katalog">Katalog</a>
              <a href="/blog">Inspirasi</a>
              <a href="/tentang">Tentang kami</a>
            </div>
            <div>
              <a href="/#faq">FAQ</a>
              <a href="/privasi">Privasi</a>
              {s.pdf && <a href={asset(s.pdf)}>Katalog PDF</a>}
            </div>
            <div>
              <Chat label={s.phone.replace(/^62/, "0")} styleName="ask" s={s} />
              {["instagram", "tiktok", "maps"]
                .filter((k) => s[k])
                .map((k) => (
                  <a key={k} href={asset(s[k])}>
                    {k}
                  </a>
                ))}
              {s.email && <a href={"mailto:" + s.email}>{s.email}</a>}
              {s.hours}
            </div>
          </div>
        </div>
      </footer>
      <Analytics id={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || (base === "https://qreativa-trial.odd-marjoram.workers.dev" ? "G-3Q5QM68KZN" : "")} siteOrigin={base} showSettings={page === "privasi"} />
    </PackageOptions>
  );
}
