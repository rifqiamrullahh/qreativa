import { base, getContent } from "../lib/content";
import { sitemapPaths } from "../lib/seo.mjs";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return sitemapPaths(await getContent()).map((path) => ({
    url: new URL(path, base + "/").toString(),
  }));
}
