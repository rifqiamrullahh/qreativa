/**
 * Only published public content (supplied by getContent) belongs in the sitemap.
 * @param {{kind: string, slug: string, category?: string}[]} rows
 */
export function sitemapPaths(rows) {
  const clean = (value) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const paths = ["/", "/katalog", "/tentang", "/blog", "/kalkulator"];
  for (const row of rows) {
    if (row.kind === "produk") {
      if (row.slug) paths.push("/katalog/" + encodeURIComponent(row.slug));
      const category = clean(row.category);
      if (category) paths.push("/kategori/" + category);
    } else if (row.kind === "artikel" && row.slug) {
      paths.push("/blog/" + encodeURIComponent(row.slug));
    }
  }
  return [...new Set(paths)];
}
export function isMeasurementId(value) {
  return typeof value === "string" && /^G-[A-Z0-9]{6,20}$/.test(value);
}
