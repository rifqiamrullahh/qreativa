import { base, getContent } from "../lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    "",
    "/katalog",
    "/tentang",
    "/blog",
    "/kalkulator",
    ...(await getContent())
      .filter((p) => ["produk", "artikel"].includes(p.kind))
      .map((p) => (p.kind === "artikel" ? "/blog/" : "/katalog/") + p.slug),
  ].map((path) => ({ url: base + path }));
}
