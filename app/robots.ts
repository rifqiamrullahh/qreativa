import { base } from "../lib/content";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: base + "/sitemap.xml",
  };
}
