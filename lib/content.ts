import { cache } from "react";
import { db, unpack, Row } from "./data";
import { seed } from "./seed.mjs";
export const getContent = cache(async (): Promise<Row[]> => {
  if (!db) return seed as Row[];
  const rows: Row[] = [];
  for (let start = 0; ; start += 200) {
    const { data, error } = await db
      .from("qr_content")
      .select("*")
      .eq("status", "terbit")
      .lte("published_at", new Date().toISOString())
      .order("rank")
      .order("id")
      .range(start, start + 199);
    if (error)
      throw new Error(
        "Katalog belum dapat dimuat. Periksa koneksi dan migrasi.",
      );
    rows.push(...data.map(unpack));
    if (data.length < 200) return rows;
  }
});
export const base = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:3000")
).replace(/\/+$/, "");