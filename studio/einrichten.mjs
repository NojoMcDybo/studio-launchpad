// Richtet das Studio in einem Projekt ein:  node einrichten.mjs <Projektordner> --person "Name" [--name "Spiel"] [--port 1475]
// Legt nur Fehlendes an und überschreibt nichts. Ein zweiter Lauf ändert deshalb nichts.
import fs from "node:fs";
import path from "node:path";
import { engine, engineText } from "./projekt.mjs";

const a = process.argv.slice(2), wert = (n) => { const i = a.indexOf("--" + n); return i < 0 ? undefined : a[i + 1]; }, ende = (t) => { console.error(t); process.exit(1); };
const ordner = a[0] && !a[0].startsWith("--") ? path.resolve(a[0]) : ende('So geht es: node einrichten.mjs <Projektordner> --person "Name" [--name "Spiel"]');
if (!fs.existsSync(ordner) || !fs.statSync(ordner).isDirectory()) ende(`Diesen Ordner gibt es nicht: ${ordner}`);
const sauber = (t) => t?.replace(/[\s"\\`{}$]+/g, " ").trim().slice(0, 40), person = sauber(wert("person")), name = sauber(wert("name")) || path.basename(ordner);
const studio = path.join(ordner, "Studio"), vorhanden = fs.existsSync(path.join(studio, "studio.json"));
if (!person && !vorhanden) ende('Wie soll das Studio dich nennen? Ergänze --person "Name".');
// je Projekt ein eigener Anschluss, damit zwei Studios nebeneinander laufen
const port = Number(wert("port")) || 1461 + [...ordner.toLowerCase()].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 98, 7);

const neu = [], lege = (rel, inhalt) => { const p = path.join(ordner, rel); if (fs.existsSync(p)) return; fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, inhalt); neu.push(rel.replaceAll("\\", "/")); };
lege("Studio/studio.json", JSON.stringify({ name, person, port }, null, 2) + "\n");
const da = JSON.parse(fs.readFileSync(path.join(studio, "studio.json"), "utf8")), vorlage = (f) => fs.readFileSync(path.join(import.meta.dirname, "vorlage", f), "utf8").replaceAll("{{person}}", () => da.person ?? "die Projektleitung").replaceAll("{{name}}", () => da.name ?? name);
for (const f of ["launchpad.mjs", "server.mjs", "wissen.mjs", "auftrag.mjs"]) lege("Studio/" + f, vorlage(f));
lege("Studio/.gitignore", ".launchpad\n.team.json*\n.klein/\nprotokoll/\n"); // Gespräche und eigene Pfade gehören nicht ins Repo
fs.writeFileSync(path.join(studio, ".launchpad"), path.resolve(import.meta.dirname, "..") + "\n");
const eintrag = (n, art, text) => lege(`Studio/wissen/${n}.md`, `---\nart: ${art}\nbewertung: offen\n---\n${text}\n`);
if (!fs.existsSync(path.join(studio, "wissen"))) {
  eintrag("Zielbild", "referenz", "So soll das fertige Spiel aussehen. Hier fehlt noch das Bild: eine Zeichnung, ein Foto oder ein erzeugtes Bild ins Projekt legen und Claude sagen, dass es das Zielbild ist.\n\nGehört zu [[Spielidee]].");
  eintrag("Spielidee", "frage", "Was tut man alle paar Sekunden, und warum fühlt es sich gut an? Ein Satz genügt für den Anfang. Das Aussehen zeigt das [[Zielbild]].");
}
lege(".claude/skills/studio/SKILL.md", vorlage("skill-studio.md"));
const regeln = path.join(ordner, "CLAUDE.md"), alt = fs.existsSync(regeln) ? fs.readFileSync(regeln, "utf8") : `# ${da.name ?? name}\n`;
if (!alt.includes("Studio/UEBERSICHT.md")) { fs.writeFileSync(regeln, alt.trimEnd() + "\n" + vorlage("CLAUDE.md")); neu.push(alt.length > 200 ? "CLAUDE.md (Abschnitt „Studio“ angehängt)" : "CLAUDE.md"); }
if (process.platform === "win32") lege("Studio starten.cmd", '@echo off\r\nstart "Studio" /min node "%~dp0Studio\\server.mjs" --oeffnen\r\n');
else { lege("Studio starten.command", '#!/bin/sh\nexec node "$(dirname "$0")/Studio/server.mjs" --oeffnen\n'); fs.chmodSync(path.join(ordner, "Studio starten.command"), 0o755); }

const e = engine(ordner);
console.log(`${da.name ?? name}: ${engineText(e) || "noch kein Projekt von Unreal oder Godot gefunden, das Studio geht trotzdem"}`);
console.log(neu.length ? `Neu angelegt:\n- ${neu.join("\n- ")}` : "Alles war schon da, nichts geändert.");
console.log(`Starten: Doppelklick auf „Studio starten“ im Projektordner. Adresse: http://127.0.0.1:${da.port ?? port}`);
