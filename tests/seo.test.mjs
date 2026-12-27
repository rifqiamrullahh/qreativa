import test from "node:test";
import assert from "node:assert/strict";
import { sitemapPaths, isMeasurementId } from "../lib/seo.mjs";
import { readFileSync } from "node:fs";
import nextConfig from "../next.config.mjs";

test("sitemap lists published public routes and deduplicates category paths", () => {
  const paths = sitemapPaths([
    {kind: "produk", slug: "essential", category: "Seminar Kit"},
    {kind: "produk", slug: "premium", category: "Seminar Kit"},
    {kind: "artikel", slug: "panduan"},
    {kind: "situs", slug: "admin"},
    {kind: "faq", slug: "private"},
  ]);
  assert.deepEqual(paths, ["/", "/katalog", "/tentang", "/blog", "/kalkulator", "/katalog/essential", "/kategori/seminar-kit", "/katalog/premium", "/blog/panduan"]);
  assert.ok(!paths.some(path => path.startsWith("/admin") || path.startsWith("/api")));
});
test("Cloudflare build uses the Cloudflare origin instead of Vercel", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.match(pkg.scripts["cf:build"], /NEXT_PUBLIC_SITE_URL=\$\{QREATIVA_CANONICAL_URL:-https:\/\/qreativa-trial\.odd-marjoram\.workers\.dev\}/);
});
test("noindex is limited to private admin and API paths", async () => {
  const headers = await nextConfig.headers();
  const blocked = headers.filter(x => x.headers.some(h => h.key === "X-Robots-Tag" && h.value.includes("noindex")));
  assert.deepEqual(blocked.map(x => x.source), ["/admin/:path*", "/api/:path*"]);
});
test("only valid GA4 measurement IDs activate optional tracking", () => {
  assert.equal(isMeasurementId("G-ABC123XYZ9"), true);
  assert.equal(isMeasurementId(""), false);
  assert.equal(isMeasurementId("UA-123456-1"), false);
  assert.equal(isMeasurementId("G-ABC<script>"), false);
});
