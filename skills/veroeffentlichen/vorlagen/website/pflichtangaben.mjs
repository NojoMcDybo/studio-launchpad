// Setzt Name, Anschrift und E-Mail in die fertige Seite ein, damit sie nicht im Code stehen.
//   node pflichtangaben.mjs <ordner> [--pflicht]     mit --pflicht bricht der Lauf ab, wenn etwas fehlt
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [ordner, pflicht] = [process.argv[2], process.argv.includes("--pflicht")];
if (!ordner) throw new Error("Aufruf: node pflichtangaben.mjs <ordner> [--pflicht]");
const FELDER = ["IMPRESSUM_NAME", "IMPRESSUM_ANSCHRIFT", "IMPRESSUM_EMAIL"];
const sicher = (s) => s.trim().replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);

const seiten = readdirSync(ordner, { recursive: true }).map(String).filter((d) => /\.html?$/i.test(d) && !d.includes("node_modules"));
const gebraucht = new Set();
for (const d of seiten) {
  const text = readFileSync(join(ordner, d), "utf8");
  const neu = text.replace(/\{\{\s*(IMPRESSUM_\w+)\s*\}\}/g, (alt, feld) => {
    gebraucht.add(feld);
    const wert = process.env[feld];
    if (!FELDER.includes(feld) || !wert?.trim()) return alt;
    return feld === "IMPRESSUM_ANSCHRIFT" ? wert.split(/,|\\n|\n/).map(sicher).filter(Boolean).join("<br>") : sicher(wert);
  });
  if (neu !== text) writeFileSync(join(ordner, d), neu);
}
const fehlt = [...gebraucht].filter((f) => !FELDER.includes(f) || !process.env[f]?.trim());
if (!gebraucht.size) console.log("Keine Platzhalter gefunden. Steht das Impressum fest in der Seite, ist das in Ordnung.");
else if (fehlt.length) {
  console.log(`::${pflicht ? "error" : "warning"}::Es fehlt: ${fehlt.join(", ")}. Einzutragen unter Settings › Secrets and variables › Actions › Variables`);
  if (pflicht) process.exitCode = 1;
} else console.log(`Pflichtangaben eingesetzt: ${[...gebraucht].join(", ")}`);
