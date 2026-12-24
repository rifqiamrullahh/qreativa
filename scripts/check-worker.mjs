import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const branch = process.env.WORKERS_CI_BRANCH;
if (branch) assert.equal(branch, "cloudflare-trial", "Unexpected Workers branch");
const config = JSON.parse(readFileSync("dist/server/wrangler.json", "utf8"));
assert.equal(config.name, "qreativa-trial");
assert.equal(config.workers_dev, true);
assert.ok(!config.routes?.length && !config.route, "Do not replace production routes");
for (const name of ["Essential", "Raras", "Nurse-Kit", "Premium"]) {
  const path = "paket/Qreativa-" + name + ".jpg";
  assert.ok(readFileSync("public/" + path).equals(readFileSync("dist/client/" + path)), path);
}
const revision = process.env.WORKERS_CI_COMMIT_SHA;
if (revision) {
  assert.match(revision, /^[a-f0-9]{40}$/i);
  writeFileSync("dist/client/worker-version.json", JSON.stringify({revision:revision.slice(0,12), source:"workers-builds"}));
  console.log("Cloudflare build revision:", revision.slice(0,12));
}
console.log("Verified the trial Worker target and all four package assets.");
