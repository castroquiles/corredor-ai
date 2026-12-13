// Weekly freshness check: fails when a listed source stops responding or an entry needs re-review.
import { readFileSync } from "node:fs";

const src = readFileSync("lib/catalog.ts", "utf8");
const urls = [...src.matchAll(/url: "(https:[^"]+)"/g)].map((m) => m[1]);
const dates = [...src.matchAll(/verified: "(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]);
let problems = 0;

const stale = dates.filter((d) => Date.now() - Date.parse(d) > 30 * 86_400_000).length;
if (stale) { console.log(`${stale} entries were last checked more than 30 days ago`); problems++; }

for (const url of urls) {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000), headers: { "User-Agent": "corridor-catalog-check" } });
    console.log(res.status, url);
    if (res.status === 404 || res.status >= 500) problems++;
  } catch (err) {
    console.log("ERR", url, err.message);
    problems++;
  }
}
process.exit(problems ? 1 : 0);
