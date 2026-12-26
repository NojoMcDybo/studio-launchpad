// Einträge lesen, Bewertung setzen, Übersicht für die Agents schreiben.
// Von Hand: node Studio/wissen.mjs  (prüft alles und erneuert UEBERSICHT.md)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { aufgaben, pruefeAufgaben } from "./aufgaben.mjs";
import { PROJEKT, SPIEL, STUDIO, istPerson } from "./projekt.mjs";

const WER = PROJEKT.person;
export const ORDNER = path.resolve(process.env.STUDIO_WISSEN ?? path.join(STUDIO, "wissen")); // Tests arbeiten auf einer Kopie

/** Reihenfolge = Verbindlichkeit. `regel` steht wörtlich in der Übersicht, die jeder Agent liest. */
export const STUFEN = {
  ziel: { name: "Ziel", rang: 5, kurz: "Da wollen wir hin", regel: "Maßstab für das Endergebnis. Vor der Arbeit ansehen, das eigene Ergebnis danebenlegen, Unterschiede benennen. Nie verändern oder ersetzen. Widerspricht etwas anderes dem Ziel, gewinnt das Ziel." },
  grundlage: { name: "Grundlage", rang: 4, kurz: "Direkt verwenden", regel: `Gilt. Direkt darauf aufbauen, ohne neu zu fragen. Abweichen nur mit einem Ja von ${WER}.` },
  richtung: { name: "Richtige Richtung", rang: 3, kurz: "Behalten und verbessern", regel: "Den Kern behalten und gezielt verbessern. Dazu sagen, was noch fehlt. Nicht als fertig behandeln und nicht neu anfangen." },
  ausarbeiten: { name: "Ausarbeiten", rang: 2, kurz: "Gewollt, aber unfertig", regel: `Gewollt, aber noch nicht gelöst. Zwei oder drei Entwürfe machen und ${WER} zeigen. Vor der Wahl nichts fest ins Spiel einbauen.` },
  idee: { name: "Idee", rang: 1, kurz: "Nur als Anregung", regel: "Nur Anregung. Das Prinzip darf einfließen, nichts davon übernehmen, nachbauen oder als beschlossen darstellen." },
  offen: { name: "Unbewertet", rang: 0, kurz: `${WER} hat noch nicht entschieden`, regel: `Noch nicht beurteilt. Nicht darauf aufbauen. Wird es gebraucht, zuerst ${WER} fragen.` },
  verworfen: { name: "Verworfen", rang: -1, kurz: "Nicht wieder vorschlagen", regel: "Abgelehnt. Weder verwenden noch erneut vorschlagen. Der Grund steht im Eintrag und gilt auch für Ähnliches." },
};
export const VERBINDUNGEN = { gehoert_zu: "gehört zu", beruht_auf: "beruht auf", blockiert: "blockiert", ersetzt: "ersetzt", widerspricht: "widerspricht" };
const LISTEN = new Set(["dateien", ...Object.keys(VERBINDUNGEN)]);

const roh = (v) => {
  v = v.trim();
  if (v.startsWith('"')) try { return String(JSON.parse(v)); } catch { return v; }
  if (v.length > 1 && v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replaceAll("''", "'");
  return v;
};

// shortcut: liest nur einfache Zeilen und Listen, wie Obsidian sie schreibt; bei verschachteltem YAML eine Bibliothek nehmen
export function lies(inhalt) {
  const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(inhalt);
  if (!m) return { kopf: {}, text: inhalt.trim() };
  const kopf = {};
  let liste = null;
  for (const z of m[1].split(/\r?\n/)) {
    const punkt = /^\s*-\s+(.*)$/.exec(z), feld = /^([\p{L}\w-]+):(?:\s+(.*))?$/u.exec(z);
    if (punkt && liste) kopf[liste].push(roh(punkt[1]));
    else if (feld) {
      const [, k, v = ""] = feld;
      liste = LISTEN.has(k) ? k : null;
      kopf[k] = liste ? (v.trim() && v.trim() !== "[]" ? [roh(v)] : []) : roh(v);
    }
  }
  return { kopf, text: inhalt.slice(m[0].length).trim() };
}

/** Setzt einzelne Felder im Kopf und lässt jede andere Zeile, wie sie war. */
export function setze(inhalt, felder) {
  const nl = inhalt.includes("\r\n") ? "\r\n" : "\n";
  const m = /^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/.exec(inhalt);
  if (!m) throw new Error("Eintrag hat keinen Kopf");
  const zeilen = m[2].split(/\r?\n/);
  for (const [k, v] of Object.entries(felder)) {
    if (LISTEN.has(k)) throw new Error(`${k} ist eine Liste`);
    const neu = `${k}: ${JSON.stringify(String(v).replace(/\s+/g, " ").trim())}`;
    const i = zeilen.findIndex((z) => z.startsWith(k + ":"));
    if (i < 0) { zeilen.push(neu); continue; }
    let n = 1;
    while (i + n < zeilen.length && /^\s/.test(zeilen[i + n])) n++; // umgebrochener Wert
    zeilen.splice(i, n, neu);
  }
  return m[1] + zeilen.join(nl) + m[3] + inhalt.slice(m[0].length);
}

export const linkZiel = (s) => s.replace(/^\[\[|\]\]$/g, "").split(/[|#]/)[0].trim();

export function alle() {
  const map = new Map();
  for (const f of fs.readdirSync(ORDNER).filter((f) => f.endsWith(".md")).sort((a, b) => a.localeCompare(b, "de"))) {
    const { kopf, text } = lies(fs.readFileSync(path.join(ORDNER, f), "utf8")), name = f.slice(0, -3);
    const e = { name, art: kopf.art || "notiz", bewertung: kopf.bewertung in STUFEN ? kopf.bewertung : "offen", bestaetigt: istPerson(kopf.bewertet_von) && !!kopf.beleg, text, dateien: kopf.dateien ?? [], links: [] };
    for (const k of ["bewertet_von", "beleg", "gilt_fuer", "nicht_fuer", "bild", "ki", "lizenz", "ort", "timer", "stand"]) if (kopf[k]) e[k] = kopf[k];
    if (e.bild && !e.dateien.includes(e.bild)) e.dateien = [e.bild, ...e.dateien];
    for (const typ of Object.keys(VERBINDUNGEN)) for (const z of kopf[typ] ?? []) e.links.push({ typ, zu: linkZiel(z) });
    for (const t of text.matchAll(/\[\[([^\]]+)\]\]/g)) { const zu = linkZiel(t[1]); if (zu !== name && !e.links.some((l) => l.zu === zu)) e.links.push({ typ: "erwaehnt", zu }); }
    e.roheBewertung = kopf.bewertung ?? "";
    map.set(name, e);
  }
  return map;
}

export function pruefe(map) {
  const fehler = [];
  for (const e of map.values()) {
    if (!(e.roheBewertung in STUFEN)) fehler.push(`${e.name}: Bewertung „${e.roheBewertung}“ gibt es nicht`);
    if (istPerson(e.bewertet_von) && !e.beleg) fehler.push(`${e.name}: „${WER}“ als Bewerter ohne Beleg, zählt als Vorschlag`);
    if (e.bewertung === "verworfen" && !e.beleg && !e.text) fehler.push(`${e.name}: verworfen ohne Grund`);
    if (e.art === "vergleich") { // erst nachsehen, wie es andere gelöst haben, dann entscheiden
      const quellen = [...new Set(e.text.match(/https?:\/\/[^\s<>()\]"]+/g))];
      if (quellen.length < 3 || new Set(quellen.map((q) => q.split("/")[2])).size < 2) fehler.push(`${e.name}: Vergleich braucht mindestens drei Quellen mit Link von verschiedenen Seiten`);
      if (!/^## Entscheidung\s+\S/m.test(e.text)) fehler.push(`${e.name}: Vergleich ohne Abschnitt „Entscheidung“`);
    }
    for (const l of e.links) if (!map.has(l.zu)) fehler.push(`${e.name}: Verknüpfung „${l.zu}“ führt ins Leere`);
    for (const d of e.dateien) if (!fs.existsSync(path.join(SPIEL, d))) fehler.push(`${e.name}: Datei fehlt: ${d}`);
  }
  return fehler;
}

export function uebersicht(map) {
  const kurz = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t);
  const aus = ["# Übersicht: was wie verbindlich ist", "", "> Wird erzeugt, nicht von Hand ändern. Einträge: `Studio/wissen/<Name>.md`, danach `node Studio/wissen.mjs`.", `> \`?\` hinter dem Namen: Bewertung ist nur ein Vorschlag von Claude. Vorläufig so behandeln, vor teuren oder schwer umkehrbaren Schritten ${WER} fragen.`, ""];
  for (const [k, s] of Object.entries(STUFEN)) {
    const teil = [...map.values()].filter((e) => e.bewertung === k);
    aus.push(`## ${s.name} (${teil.length})`, s.regel, "");
    for (const e of teil) {
      const w = e.links.filter((l) => l.typ === "widerspricht").map((l) => l.zu);
      aus.push(`- **${e.name}**${e.bestaetigt ? "" : " ?"} (${e.art})` + (e.gilt_fuer ? `, gilt für: ${e.gilt_fuer}` : "") + (e.nicht_fuer ? `; NICHT für: ${e.nicht_fuer}` : "") + (k === "verworfen" && e.beleg ? `, Grund: ${kurz(e.beleg, 110)}` : "") + (/^nein/i.test(e.ki ?? "") ? "; **darf nicht in KI-Werkzeuge**" : "") + (w.length ? `; widerspricht: ${w.join(", ")}` : "") + (e.bild && s.rang >= 3 ? ` · \`${e.bild}\`` : ""));
    }
    if (teil.length) aus.push("");
  }
  return aus.join("\n");
}

/** Liest alles neu und schreibt die Übersicht, falls sie sich geändert hat. */
export function erneuere() {
  const map = alle(), ziel = path.join(ORDNER, "..", "UEBERSICHT.md"), neu = uebersicht(map);
  if (!fs.existsSync(ziel) || fs.readFileSync(ziel, "utf8") !== neu) fs.writeFileSync(ziel, neu);
  return map;
}

export function haupt() {
  const map = erneuere(), auf = aufgaben(), fehler = [...pruefe(map), ...pruefeAufgaben(auf)];
  console.log(`${map.size} Einträge, ${[...map.values()].filter((e) => !e.bestaetigt && e.bewertung !== "offen").length} Bewertungen unbestätigt, ${auf.size} Aufgaben, ${[...auf.values()].filter((a) => a.stand === "abnahme").length} zur Abnahme`);
  for (const f of fehler) console.log("  ! " + f);
  process.exitCode = fehler.length ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) haupt();
