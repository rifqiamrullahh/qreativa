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
  const { item, s, page, path, slug } = await resolve(props),
    title =
      (item?.seo || item?.title || (page === "kategori" ? slug : pages[page])) +
      " | " +
      s.title,
    description = item?.meta || item?.description || s.meta || s.description;
  return {
    title,
    description,
    alternates: { canonical: "/" + path.join("/") },
    icons: { icon: asset(s.icon) || "/q-mark.svg", apple: "/qreativa-180.png" },
    openGraph: { title, description, images: [asset(item?.image || s.image)] },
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
              pesan sebelum mengirimnya.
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
    </PackageOptions>
  );
}
