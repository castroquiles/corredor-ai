// Builds embed/corredor-embed.html: one self-contained file to paste into a Wix "Embed code" element.
// It bakes in the catalog, countries and Spanish/English strings so the page works with no server.
// Re-run `npm run embed` after every catalog edit, then paste the new file into Wix.
import { readFileSync, writeFileSync } from "node:fs";
import { CATALOG } from "../lib/catalog.ts";
import { COUNTRIES } from "../lib/countries.ts";
import { DICT } from "../lib/i18n.ts";

const KEEP = /^(ro_|in_|k_|r_|st_|src_|chat_|p_country(_ph)?$|p_role$|p_interests$|p_delete$|brandShort$|days?$|today$|all$|save$|saved$|source$|verified$|requirements$|noResults$|onlyMine$|footer_note$)/;
const T = Object.fromEntries(
  ["es", "en"].map((l) => [l, Object.fromEntries(Object.entries(DICT[l]).filter(([k]) => KEEP.test(k)))]),
);
const data = JSON.stringify({ CATALOG, COUNTRIES, T }).replace(/</g, "\\u003c");

const tpl = readFileSync(new URL("../embed/template.html", import.meta.url), "utf8");
if (!tpl.includes("/*DATA*/null")) throw new Error("template is missing the /*DATA*/null marker");
const out = tpl.replace("/*DATA*/null", () => data);
writeFileSync(new URL("../embed/corredor-embed.html", import.meta.url), out);
console.log(`embed/corredor-embed.html written: ${CATALOG.length} records, ${(out.length / 1024).toFixed(1)} KB`);
