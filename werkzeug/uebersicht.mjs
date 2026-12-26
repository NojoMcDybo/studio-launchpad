// Baut uebersicht.html aus der Vorlage und den echten Dateien des Design-Profils.
//   node werkzeug/uebersicht.mjs                          schreibt uebersicht.html
//   node werkzeug/uebersicht.mjs <privat.html> <ausgabe>  dieselbe Seite mit zusätzlichen Teilen, die nicht ins Repo gehören
// <privat.html> enthält zusätzliche .bereich-Abschnitte und davor, bis <!--ENDE-VERGLEICH-->, einen Einschub unter „Farben“.
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { lies as liesBibliothek, links, name } from "./bibliothek.mjs";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (d) => readFileSync(join(wurzel, d), "utf8").replace(/\r\n/g, "\n");
const profil = (d) => lies(`skills/gestaltung/profile/nojo/${d}`);
const alsSkript = (t) => t.replace(/^(import|export) .*from .*;$/gm, "").replace(/^export /gm, "");

const sicher = (t) => t.replace(/[&<>"]/g, (z) => `&#${z.charCodeAt()};`);
const nachDraussen = (url, text, zusatz = "") => `<a href="${sicher(url)}" target="_blank" rel="noopener"${zusatz}>${text}</a>`;
const adresse = (t) => t.toLowerCase().replace(/[äöüß]/g, (z) => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" })[z]).replace(/[^a-z0-9]+/g, "-");
function bibliothek() {
  const teile = liesBibliothek(), ziel = Object.fromEntries(teile.flatMap((t) => t.eintraege).filter((e) => e.Name).map((e) => [name(e), links(e)[0]]));
  const idee = (e) => `<li class="n-card" data-eintrag><canvas data-skizze="${sicher(e.Idee)}" aria-hidden="true"></canvas><h3>${sicher(e.Idee)}</h3><p>${sicher(e["So sieht es aus"])}</p><p class="wofuer"><b>Gut für</b> ${sicher(e["Gut für"])}</p><p class="wofuer"><b>Hilft dabei</b> ${e["Hilft dabei"].split(", ").map((n) => nachDraussen(ziel[n], sicher(n))).join(", ")}</p></li>`;
  const werkzeug = (e) => {
    const [stufe, lizenz] = e.Nutzung.split(" · "), [quelle, seite] = links(e), n = sicher(name(e));
    return `<li data-eintrag data-stufe="${stufe}"><div>${nachDraussen(quelle, n, ' class="name"')}<small><i></i>${stufe}${lizenz ? ` · ${sicher(lizenz)}` : ""}</small></div><p>${sicher(e["Wofür"])}${e.Beachten ? `<small>${sicher(e.Beachten)}</small>` : ""}</p>${seite ? nachDraussen(seite, "Ansehen", ` class="ansehen" aria-label="${n} ansehen"`) : ""}</li>`;
  };
  return teile.map((t) => `<div class="gruppe"><h2 id="bibliothek/${adresse(t.titel)}">${sicher(t.titel)}</h2><p>${sicher(t.text)}</p><ul class="${t.eintraege[0].Idee ? "ideen" : "repos"}">${t.eintraege.map(t.eintraege[0].Idee ? idee : werkzeug).join("")}</ul></div>`).join("\n");
}

export function baue(privat = "") {
  const ts = ["nojo-icons.ts", "nojo-ui.ts"].map((d) => alsSkript(stripTypeScriptTypes(profil(d), { mode: "transform" })));
  const symbole = JSON.parse(profil("nojo-icons.ts").match(/export const NOJO_ICONS = (\{[\s\S]*?\n\}) as const/)[1]);
  const bild = (n) => {
    if (!symbole[n]) throw new Error(`Symbol „${n}“ gibt es nicht`);
    return profil(`icons/${n}.svg`).trim().replace("<svg ", `<svg class="n-i n-i-${symbole[n].kind}" aria-hidden="true" `);
  };
  const [vergleich, bereiche] = privat.includes("<!--ENDE-VERGLEICH-->") ? privat.split("<!--ENDE-VERGLEICH-->") : ["", privat];
  const seite = lies("werkzeug/uebersicht.vorlage.html").replace("<!--VERGLEICH-->", () => vergleich).replace("<!--PRIVAT-->", () => bereiche).replace("<!--BIBLIOTHEK-->", bibliothek);
  const namen = new Set(["back", "next", ...[...seite.matchAll(/data-bild="([\w-]+)"/g)].map((m) => m[1])]);
  return seite
    .replace("/*CSS*/", () => profil("nojo-ui.css") + profil("muster.css"))
    .replace("/*JS*/", () => [...ts, alsSkript(profil("muster.js")), lies("werkzeug/skizzen.js")].join("\n"))
    .replace("/*BILDER*/{}", () => JSON.stringify(Object.fromEntries([...namen].map((n) => [n, bild(n)]))))
    .replace("{{anzahl}}", String(Object.keys(symbole).length))
    .replace("{{symbole}}", () => Object.keys(symbole).map((n) => `<figure>${bild(n)}<figcaption>${n}</figcaption></figure>`).join(""))
    .replace(/\{\{([\w-]+)\}\}/g, (_, n) => bild(n));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [privat, ausgabe] = process.argv.slice(2);
  writeFileSync(ausgabe ?? join(wurzel, "uebersicht.html"), baue(privat && readFileSync(privat, "utf8")));
  console.log(`Geschrieben: ${ausgabe ?? "uebersicht.html"}`);
}
