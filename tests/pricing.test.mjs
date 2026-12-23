import test from "node:test";
import assert from "node:assert/strict";
import { quote } from "../lib/price.mjs";
import { seed } from "../lib/seed.mjs";
const p = { price: 100000, qty: 100, tiers: "300:80000\n200:90000", moq: 50 };
test("Minimum order dan batas harga bertingkat", () => {
  assert.deepEqual(
    [0, 49, 50, 199, 200, 300].map((n) => quote(p, n)),
    [null, null, 100000, 100000, 90000, 80000],
  );
  assert.equal(quote({ ...p, mode: "Hubungi kami" }, 200), null);
});
test("Rekomendasi 150 peserta dengan Rp12 juta", () => {
  assert.deepEqual(
    seed
      .filter((p) => p.kind === "produk" && quote(p, 150) * 150 <= 12000000)
      .map((x) => x.title),
    ["Raras", "Essential"],
  );
});
