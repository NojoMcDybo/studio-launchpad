// Bereiche und Tore. Ihre Texte stehen im Skill „spiel“, damit Claude mit und ohne Studio nach denselben arbeitet.
import fs from "node:fs";
import path from "node:path";
import { LAUNCHPAD } from "./projekt.mjs";

const SPIEL_SKILL = path.join(LAUNCHPAD, "skills", "spiel"), lies = (...p) => fs.readFileSync(path.join(SPIEL_SKILL, ...p), "utf8").replaceAll("\r\n", "\n");
const punkte = (t) => [...t.matchAll(/^- (.+)$/gm)].map((m) => m[1].trim());
const GRUPPEN = { "Führung": ["leitung", "recherche"], "Spiel und Geschichte": ["spieldesign", "geschichte", "welt"], "Bild und Ton": ["kunst", "modelle", "licht", "animation", "film", "oberflaeche", "ton"], Technik: ["technik", "werkzeuge"], "Prüfen": ["test", "spieler", "zugang", "sprachen"], "Nach draußen": ["markt", "veroeffentlichung"] };
/** { kunst: { name, kurz, ab (Tor, ab dem der Bereich zählt), wissen: [Arten], gruppe, text, punkte } } */
export const ROLLEN = Object.fromEntries(Object.entries(GRUPPEN).flatMap(([gruppe, l]) => l.map((k) => {
  const [, name, kurz, ab, wissen, text] = /^# (.+)\n+Kurz: (.+)\nAb: (\w+)\nWissen: (.+)\n+([\s\S]+)$/.exec(lies("rollen", k + ".md"));
  return [k, { name: name.trim(), kurz: kurz.trim(), ab, wissen: wissen === "keins" ? [] : wissen.split(", "), gruppe, text: text.trim(), punkte: punkte(text.split("## Abnahme")[1]) }];
})));
/** { konzept: { name, kurz, punkte } } in der Reihenfolge des Projekts */
export const TORE = Object.fromEntries([...lies("abnahme.md").matchAll(/^### (\w+): (.+)\nKurz: (.+)\n((?:- .+\n)+)/gm)].map(([, k, name, kurz, l]) => [k, { name, kurz, punkte: punkte(l) }]));
/** Was in der Anweisung eines Mitarbeiters steht: seine Rolle, der Vergleich vor dem Bauen und der Weg zur Abnahme */
export const rollentext = (k, person) => (ROLLEN[k] ? `\n\nDein Bereich: ${ROLLEN[k].name}.\n${ROLLEN[k].text}` : "") + `\n\nErst vergleichen, dann bauen. Bevor etwas Neues entsteht oder du einen Lösungsweg wählst, sieh in Studio/UEBERSICHT.md nach, ob es dazu schon einen Vergleich gibt. Wenn nicht, lies ${path.join(SPIEL_SKILL, "vergleich.md")} und lege Studio/wissen/Vergleich <Thema>.md an: wie große Studios und Fachleute genau dieses Problem gelöst haben, mit mindestens zwei verschiedenen Spielen oder Studios als Vorbild und dazu der Anleitung der Engine, alles selbst gelesen, und was davon hier passt. Zeig ihn in drei Sätzen und bau erst danach. Ausgenommen sind nur Fehler mit klarer Ursache und kleine Korrekturen an Vorhandenem. Findest du nichts Belastbares, sag das und mach einen kleinen Versuch, statt eine Quelle zu erfinden.\n\nBevor du Gebautes abgibst, starte es einmal in der Engine und lies die Ausgabe auf Fehler. Findest du die Engine nicht, frag nach dem Ort und halte ihn in der CLAUDE.md fest. Ging es nicht, steht „nicht gestartet“ ganz oben in deiner Antwort.\n\nAbnahme wie in einem großen Studio. Jede größere Arbeit ist eine Aufgabe in Studio/wissen/aufgaben/<Name>.md, Form und Stände stehen in ${path.join(SPIEL_SKILL, "abnahme.md")}. Setz stand: arbeit, wenn du anfängst, und trag dich bei wer ein. Bist du fertig, geh die Prüfpunkte deines Bereichs einzeln durch, hak nur ab, was du wirklich angesehen oder gemessen hast, leg ein Bild aus der Spielkamera dazu, setz stand: abnahme und führ node Studio/wissen.mjs aus. Abnehmen darf nur ${person}: stand: fertig und abgenommen_von schreibst du nie selbst.`;
