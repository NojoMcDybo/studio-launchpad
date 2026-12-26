// Aufgaben mit Abnahme, eine Datei je Aufgabe unter Studio/wissen/aufgaben. Machen darf sie jeder, abnehmen nur die Person.
import fs from "node:fs";
import path from "node:path";
import { PROJEKT, SPIEL, istPerson } from "./projekt.mjs";
import { ROLLEN, TORE } from "./rollen.mjs";
import { ORDNER, lies, setze } from "./wissen.mjs";

export const STAENDE = { abnahme: "Zur Abnahme", aendern: "Ändern", arbeit: "In Arbeit", bereit: "Geplant", fertig: "Abgenommen" };
export const ordner = () => path.join(ORDNER, "aufgaben");
const SICHTBAR = "Bild und Ton";

export function aufgaben() {
  const map = new Map(); let l; try { l = fs.readdirSync(ordner()); } catch { return map; }
  for (const f of l.filter((f) => f.endsWith(".md")).sort((a, b) => a.localeCompare(b, "de"))) {
    const p = path.join(ordner(), f), { kopf, text } = lies(fs.readFileSync(p, "utf8")), name = f.slice(0, -3), ja = istPerson(kopf.abgenommen_von) && !!kopf.beleg;
    const a = { name, bereich: Object.hasOwn(ROLLEN, kopf.bereich ?? "") ? kopf.bereich : "leitung", stand: kopf.stand === "fertig" ? (ja ? "fertig" : "abnahme") : Object.hasOwn(STAENDE, kopf.stand ?? "") ? kopf.stand : "bereit", t: Math.round(fs.statSync(p).mtimeMs), roh: kopf };
    for (const k of ["wer", "fertig_wenn", "bild", "beleg"]) if (kopf[k]) a[k] = kopf[k];
    if (Object.hasOwn(TORE, kopf.tor ?? "")) a.tor = kopf.tor;
    a.punkte = [...text.matchAll(/^- \[([ xX])\] (.+)$/gm)].map(([, x, t]) => ({ ok: x !== " ", text: t.trim() }));
    a.text = text.replace(/^- \[[ xX]\] .+\n?/gm, "").replace(/^## Geprüft\s*(?=\n##|$(?![\s\S]))/m, "").trim();
    map.set(name, a);
  }
  return map;
}

export function pruefeAufgaben(map) {
  const fehler = [];
  for (const a of map.values()) {
    const sag = (t) => fehler.push(`Aufgabe ${a.name}: ${t}`), k = a.roh;
    if (!Object.hasOwn(ROLLEN, k.bereich ?? "")) sag(`Bereich „${k.bereich ?? ""}“ gibt es nicht`);
    if (!Object.hasOwn(STAENDE, k.stand ?? "")) sag(`Stand „${k.stand ?? ""}“ gibt es nicht`);
    if (k.tor && !a.tor) sag(`Tor „${k.tor}“ gibt es nicht`);
    if (k.stand === "fertig" && a.stand !== "fertig") sag(`abnehmen kann nur ${PROJEKT.person}, zählt als „Zur Abnahme“`);
    if (a.bild && !fs.existsSync(path.join(SPIEL, a.bild))) sag(`Bild fehlt: ${a.bild}`);
    if (a.stand !== "abnahme") continue;
    if (!a.tor && !a.fertig_wenn) sag("„fertig_wenn“ fehlt");
    if (!a.punkte.some((p) => p.ok)) sag("unter „Geprüft“ ist nichts abgehakt");
    for (const p of a.punkte) if (!p.ok && !/:\s*\S/.test(p.text)) sag(`offener Punkt ohne Grund: ${p.text}`);
    if (!a.bild && ROLLEN[a.bereich].gruppe === SICHTBAR && a.bereich !== "ton") sag("Bild oder Video zum Ansehen fehlt");
  }
  return fehler;
}

/** Urteil der Person: { name | tor, stand: "fertig" | "aendern", text }. Liefert die Aufgabe oder null. */
export function urteile({ name, tor, stand, text } = {}) {
  const map = aufgaben(), heute = new Date().toLocaleDateString("de-DE"), t = typeof text === "string" ? text.trim().slice(0, 4000) : "";
  let a = typeof tor === "string" ? [...map.values()].find((x) => x.tor === tor) : map.get(name);
  if ((stand !== "fertig" && stand !== "aendern") || (stand === "aendern" && !t)) return null;
  if (!a) { // ein Tor darf die Person auch öffnen, ohne dass es jemand vorgelegt hat
    if (typeof tor !== "string" || !Object.hasOwn(TORE, tor) || stand !== "fertig") return null;
    a = { name: `Tor ${TORE[tor].name}`, bereich: "leitung", tor, roh: {} }; fs.mkdirSync(ordner(), { recursive: true });
    fs.writeFileSync(path.join(ordner(), a.name + ".md"), `---\nbereich: leitung\ntor: ${tor}\nstand: bereit\n---\n${TORE[tor].kurz}.\n`, { flag: "wx" });
  }
  const p = path.join(ordner(), a.name + ".md"), felder = stand === "fertig" ? { stand, abgenommen_von: PROJEKT.person, beleg: `${heute}, im Studio abgenommen${t ? `: ${t.slice(0, 400)}` : ""}` } : { stand, ...(a.roh.abgenommen_von && { abgenommen_von: "", beleg: "" }) };
  let neu = setze(fs.readFileSync(p, "utf8"), felder);
  if (stand === "aendern") neu = `${neu.trimEnd()}\n\n## Rückmeldung vom ${heute}\n${t.split(/\r?\n/).map((z) => "> " + z).join("\n")}\n`;
  fs.writeFileSync(p + ".neu", neu); fs.renameSync(p + ".neu", p); return { ...a, stand };
}
