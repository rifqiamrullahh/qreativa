import { createClient } from "@supabase/supabase-js";
export type Row = {
  title: string;
  kind: string;
  slug: string;
  [key: string]: any;
};
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: typeof window !== "undefined",
          autoRefreshToken: typeof window !== "undefined",
          detectSessionInUrl: typeof window !== "undefined",
        },
      })
    : null;
export const money = (n: number) =>
  "Rp" + Math.round(n).toLocaleString("id-ID");
export const wa = (s: Row, msg: string) =>
  "https://wa.me/" +
  s.phone.replace(/^0/, "62").replace(/\D/g, "") +
  "?text=" +
  encodeURIComponent(msg);
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const lines = (s = "") =>
  s
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
export const asset = (url = "") =>
  /^(https:\/\/|\/(?!\/))/.test(url) ? url : "";
export const unpack = (x: any): Row => ({
  ...x.data,
  id: x.id,
  kind: x.kind,
  slug: x.slug,
  rank: x.rank,
  status: x.status,
  published_at: x.published_at,
});
