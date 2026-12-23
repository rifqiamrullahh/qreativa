import { db } from "../../../lib/data";
export async function POST(req: Request) {
  if (
    !db ||
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    Number(req.headers.get("content-length")) > 1024
  )
    return new Response(null, { status: 204 });
  const e = await req.json().catch(() => null);
  if (
    e &&
    ["wa", "view"].includes(e.name) &&
    /^\/[a-z0-9/-]{0,180}$/.test(e.path)
  )
    await db.from("qr_events").insert({ name: e.name, path: e.path });
  return new Response(null, { status: 204 });
}
