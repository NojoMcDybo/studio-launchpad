#!/usr/bin/env node
// Festes Prüfskript des Launchpads. Liest nur und ändert nichts. Braucht Node ab Version 20, sonst nichts.
//   node pruefe.mjs [projektordner] [--seite ordner] [--ohne-netz] [--json]
// --seite prüft zusätzlich die fertig gebaute Website (auch wenn Git den Ordner ignoriert).
// Ins Netz geht nur „npm audit“ (schickt die Paketliste an npm). Ende mit Code 1, sobald ein kritischer Fund vorliegt.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const schalter = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const seite = option("--seite"), alsJson = schalter("--json"), ohneNetz = schalter("--ohne-netz");
const wurzel = resolve(args[0] ?? ".");
if (!existsSync(wurzel) || !statSync(wurzel).isDirectory()) { console.error(`Ordner nicht gefunden: ${wurzel}`); process.exit(2); }
if (seite && !existsSync(join(wurzel, seite))) { console.error(`Ordner der fertigen Seite nicht gefunden: ${seite}`); process.exit(2); }

const funde = [], offen = [];
const fund = (schwere, titel, stelle, folge, vorschlag) => funde.push({ schwere, titel, stelle, folge, vorschlag });
const lauf = (programm, argumente, optionen = {}) =>
  spawnSync(programm, argumente, { cwd: wurzel, encoding: "utf8", maxBuffer: 256e6, windowsHide: true, ...optionen });

// ---------- Dateien ----------
const AUSLASSEN = new Set([".git", "node_modules", "target", ".venv", "venv", "__pycache__", "DerivedData", "Pods"]);
function wandere(ordner, liste = []) {
  for (const e of readdirSync(ordner, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!AUSLASSEN.has(e.name)) wandere(join(ordner, e.name), liste); }
    else if (e.isFile()) liste.push(relative(wurzel, join(ordner, e.name)).replaceAll("\\", "/"));
  }
  return liste;
}
// Nur ein eigenes Repo zählt; liegt der Ordner in einem fremden Repo darüber, gilt er als Ordner ohne Git
const git = existsSync(join(wurzel, ".git")) && lauf("git", ["rev-parse", "--git-dir"]).status === 0;
const gitListe = (...a) => lauf("git", ["ls-files", "-z", ...a]).stdout.split("\0").filter(Boolean);
const verfolgt = new Set(git ? gitListe("--cached") : []);
const dateien = new Set(git ? [...verfolgt, ...gitListe("--others", "--exclude-standard")] : wandere(wurzel));
const seitendateien = seite ? wandere(join(wurzel, seite)) : [];
for (const d of seitendateien) dateien.add(d);

const inhalte = new Map();
let zuGross = 0;
for (const d of dateien) {
  const pfad = join(wurzel, d);
  let info;
  try { info = statSync(pfad); } catch { continue; } // in Git noch gelistet, aber gelöscht
  if (!info.isFile()) continue;
  if (info.size > 5e6) { zuGross++; continue; }
  const roh = readFileSync(pfad);
  if (!roh.subarray(0, 8000).includes(0)) inhalte.set(d, roh.toString("utf8"));
}
const alle = [...dateien];

// ---------- Zugangsdaten ----------
const MUSTER = [
  ["Privater Schlüssel", /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----/g],
  ["Schlüssel zum Signieren von Updates", /dW50cnVzdGVkIGNvbW1lbnQ6IHJzaWduIGVuY3J5cHRlZCBzZWNyZXQga2V5[\w+/=]{40,}/g],
  ["AWS-Zugang", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ["GitHub-Zugang", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})/g],
  ["Google-Schlüssel", /\bAIza[0-9A-Za-z_-]{35}/g],
  ["Stripe-Schlüssel", /\b[sr]k_live_[0-9A-Za-z]{20,}/g],
  ["Slack-Zugang", /\bxox[abprs]-[0-9A-Za-z-]{20,}/g],
  ["Anthropic-Schlüssel", /\bsk-ant-[\w-]{30,}/g],
  ["OpenAI-Schlüssel", /\bsk-(?:proj-|svcacct-)?(?!ant-)[A-Za-z0-9_-]{40,}/g],
  ["Telegram-Bot", /\b\d{8,10}:AA[\w-]{33}\b/g],
  ["Zugang in einer Adresse", /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'<>]+:([^\s:/@"'<>]{6,})@[\w.-]+/g],
];
const VERMUTUNG = /(?:passw(?:or[dt]|d)|secret|api[_-]?key|access[_-]?key|auth[_-]?token|token)["']?\s*[:=]\s*["']([^"'\s]{12,})["']/gi;
const PLATZHALTER = /example|beispiel|placeholder|platzhalter|your|dein|changeme|dummy|muster|xxxx|\*\*\*|\.\.\.|\$\{|\{\{|<[^>]+>|process\.env|secrets\./i;
const unordnung = (s) => { const n = {}; for (const c of s) n[c] = (n[c] ?? 0) + 1; return -Object.values(n).reduce((a, v) => a + (v / s.length) * Math.log2(v / s.length), 0); };
const kurz = (s) => `${s.slice(0, 4)}… (${s.length} Zeichen)`;
function schluesselIn(zeile) {
  const treffer = [];
  for (const [art, re] of MUSTER) for (const m of zeile.matchAll(re)) if (!PLATZHALTER.test(m[1] ?? m[0])) treffer.push({ art, wert: m[1] ?? m[0], sicher: true });
  if (!treffer.length) for (const m of zeile.matchAll(VERMUTUNG)) if (!PLATZHALTER.test(m[1]) && unordnung(m[1]) > 3.4) treffer.push({ art: "Möglicher Schlüssel oder Passwort", wert: m[1], sicher: false });
  return treffer;
}
const FOLGE_SCHLUESSEL = "Wer das liest, kann den Zugang benutzen, auf Kosten und im Namen des Besitzers.";
const jetzt = new Set();
for (const [d, text] of inhalte) {
  const zeilen = text.split("\n");
  zeilen.forEach((z, i) => {
    for (const t of schluesselIn(z)) {
      jetzt.add(t.wert);
      fund(t.sicher ? "kritisch" : "wichtig", t.art, `${d}:${i + 1}, ${kurz(t.wert)}`, FOLGE_SCHLUESSEL,
        "Echt? Dann zuerst beim Anbieter sperren und neu anlegen, danach aus der Datei nehmen und als Secret hinterlegen. Nur ein Beispiel? Dann als Beispiel kenntlich machen.");
    }
  });
}
for (const d of alle) {
  const n = basename(d);
  const geheim = /\.(p8|p12|pfx|keystore|jks|mobileprovision)$/i.test(n) || /^id_(rsa|ed25519|ecdsa)$/.test(n);
  const env = /^\.env(\..+)?$/.test(n) && !/example|sample|template|beispiel|vorlage/i.test(n) && /^\s*[A-Z_]+\s*=\s*\S/m.test(inhalte.get(d) ?? "");
  if (geheim || env) fund(verfolgt.has(d) ? "kritisch" : "wichtig", "Datei mit Zugangsdaten", d,
    verfolgt.has(d) ? "Sie wird mit hochgeladen und bleibt im Verlauf." : "Sie ist nicht ausgeschlossen und würde beim nächsten Speichern in Git mitgenommen.",
    "In .gitignore eintragen. War sie schon hochgeladen, die Zugänge darin sperren und erneuern.");
}

async function verlauf() {
  const kind = spawn("git", ["log", "--all", "-p", "--unified=0", "--no-color", "--no-ext-diff", "--no-textconv", "--format=%x01%h %as"], { cwd: wurzel, windowsHide: true });
  let commit = "", datei = "";
  const gesehen = new Set();
  const ende = new Promise((ok) => { kind.on("close", ok); kind.on("error", () => ok(-1)); });
  kind.stderr.resume();
  for await (const z of createInterface({ input: kind.stdout, crlfDelay: Infinity })) {
    if (z.startsWith("\x01")) commit = z.slice(1);
    else if (z.startsWith("+++ ")) datei = z.slice(4).replace(/^b\//, "");
    else if (z.startsWith("+") && z.length < 20000) for (const t of schluesselIn(z)) {
      if (jetzt.has(t.wert) || gesehen.has(t.wert)) continue;
      gesehen.add(t.wert);
      fund(t.sicher ? "kritisch" : "wichtig", `${t.art} im Git-Verlauf`, `${datei}, Stand ${commit}, ${kurz(t.wert)}`,
        `Aus der aktuellen Datei gelöscht, im Verlauf aber weiter lesbar. ${FOLGE_SCHLUESSEL}`, "Beim Anbieter sperren und neu anlegen. Erst danach über das Bereinigen des Verlaufs nachdenken.");
    }
  }
  if (await ende !== 0) offen.push("Git-Verlauf: Lesen abgebrochen, Ergebnis unvollständig");
}
if (git && lauf("git", ["rev-parse", "HEAD"]).status === 0) {
  await verlauf();
  if (lauf("git", ["rev-parse", "--is-shallow-repository"]).stdout.trim() === "true") offen.push("Git-Verlauf: Es ist nur ein Teil des Verlaufs da");
  const adressen = new Set(lauf("git", ["log", "--all", "--format=%ae%n%ce"]).stdout.split("\n").filter((a) => a.includes("@") && !/noreply/i.test(a)));
  if (adressen.size) fund("Hinweis", "E-Mail-Adresse im Git-Verlauf", [...adressen].map((a) => a.replace(/^(.).*@/, "$1…@")).join(", "),
    "In einem öffentlichen Repo kann sie jeder auslesen.", "Für neue Stände die noreply-Adresse von GitHub einstellen.");
} else offen.push("Git-Verlauf: kein Git-Repo oder noch kein gespeicherter Stand");

if (git && lauf("gitleaks", ["version"]).status === 0) {
  const ablage = mkdtempSync(join(tmpdir(), "pruefe-"));
  const bericht = join(ablage, "gitleaks.json");
  const r = lauf("gitleaks", ["git", ".", "--redact", "--no-banner", "--exit-code", "0", "--report-format", "json", "--report-path", bericht]);
  if (r.status === 0 && existsSync(bericht)) for (const g of JSON.parse(readFileSync(bericht, "utf8") || "[]") ?? [])
    fund("kritisch", `Gitleaks: ${g.Description || g.RuleID}`, `${g.File}:${g.StartLine}, Stand ${String(g.Commit).slice(0, 7)}`, FOLGE_SCHLUESSEL, "Prüfen, ob echt. Falls ja: sperren und neu anlegen.");
  else offen.push("Gitleaks: ließ sich nicht ausführen");
  rmSync(ablage, { recursive: true, force: true });
} else offen.push("Gitleaks ist nicht installiert; die eigene Suche kennt weniger Schlüsselarten");

// ---------- Persönliches ----------
const pfade = new Map();
for (const [d, text] of inhalte) for (const m of text.matchAll(/(?:[A-Z]:[\\/]+(?:Users|Benutzer)[\\/]+|\/(?:Users|home)\/)([\w.-]+)/g))
  if (!/^(runner|you|user|username|name|public|default|dein.*|beispiel|vsts|shared)$/i.test(m[1])) pfade.set(d, (pfade.get(d) ?? 0) + 1);
if (pfade.size) fund("Hinweis", "Pfad mit Benutzername", [...pfade.keys()].slice(0, 8).join(", ") + (pfade.size > 8 ? ` und ${pfade.size - 8} weitere` : ""),
  "Verrät den Namen des Benutzerkontos und funktioniert auf anderen Rechnern nicht.", "Durch einen Pfad relativ zum Projekt ersetzen.");

// ---------- Fremde Bausteine: Lücken ----------
for (const lock of alle.filter((d) => basename(d) === "package-lock.json")) {
  if (ohneNetz) { offen.push(`Bekannte Lücken in ${lock}: ohne Netz gestartet`); continue; }
  const audit = (extra) => {
    // npm ist unter Windows ein Skript und braucht dort die Shell; die Argumente sind fest
    const r = lauf(["npm audit --json --package-lock-only", extra].join(" ").trim(), [], { cwd: dirname(join(wurzel, lock)), shell: true });
    try { return JSON.parse(r.stdout).metadata.vulnerabilities; } catch { return null; }
  };
  const [nutzer, gesamt] = [audit("--omit=dev"), audit("")];
  if (!nutzer || !gesamt) { offen.push(`Bekannte Lücken in ${lock}: npm audit lief nicht`); continue; }
  const text = (v) => ["critical", "high", "moderate", "low"].filter((k) => v[k]).map((k) => `${v[k]} ${{ critical: "kritische", high: "hohe", moderate: "mittlere", low: "geringe" }[k]}`).join(", ");
  if (nutzer.total) fund(nutzer.critical ? "kritisch" : nutzer.high ? "wichtig" : "Hinweis", "Bekannte Lücken in ausgelieferten Bausteinen", `${lock}: ${text(nutzer)}`,
    "Angriffe darauf sind öffentlich beschrieben. Ob sie hier greifen, hängt von der Nutzung ab.", "Mit „npm audit“ ansehen, aktualisieren, Tests laufen lassen.");
  if (gesamt.total > nutzer.total) fund("Hinweis", "Bekannte Lücken in Entwicklungswerkzeugen", `${lock}: ${gesamt.total - nutzer.total}`,
    "Betrifft den Rechner, auf dem gebaut wird, nicht die Nutzer.", "Beim nächsten Update miterledigen.");
}
const cargoSperren = alle.filter((d) => basename(d) === "Cargo.lock");
if (cargoSperren.length) {
  if (!ohneNetz && lauf("cargo", ["audit", "--version"]).status === 0) for (const lock of cargoSperren) {
    try {
      const n = JSON.parse(lauf("cargo", ["audit", "--json", "--file", join(wurzel, lock)]).stdout).vulnerabilities.count;
      if (n) fund("wichtig", "Bekannte Lücken in Rust-Bausteinen", `${lock}: ${n}`, "Angriffe darauf sind öffentlich beschrieben.", "Mit „cargo audit“ ansehen und aktualisieren.");
    } catch { offen.push(`Bekannte Lücken in ${lock}: cargo audit lief nicht`); }
  } else offen.push("Bekannte Lücken in Rust-Bausteinen: cargo-audit fehlt. Auf GitHub übernimmt das Dependabot");
}
for (const d of alle.filter((d) => /^(requirements.*\.txt|poetry\.lock|uv\.lock|yarn\.lock|pnpm-lock\.yaml|Package\.resolved|Gemfile\.lock|go\.sum|composer\.lock)$/.test(basename(d))))
  offen.push(`Bekannte Lücken in ${d}: dafür Dependabot auf GitHub nutzen`);

// ---------- Lizenzen ----------
const STRENG = /\b(AGPL|GPL|SSPL)/i, EINGESCHRAENKT = /PolyForm|BUSL|Business Source|Commons Clause|Elastic|CC-BY-NC|NonCommercial|UNLICENSED/i;
// „MIT OR GPL“ erlaubt die Wahl; erst wenn jede Alternative unpassend ist, zählt es
function lizenzart(ausdruck) {
  const wahl = String(ausdruck).replace(/[()]/g, "").split(/\s+OR\s+/i);
  const art = (l) => (EINGESCHRAENKT.test(l) ? "eingeschraenkt" : STRENG.test(l.replace(/LGPL/gi, "")) ? "streng" : /LGPL|MPL|EPL/i.test(l) ? "teilweise" : "frei");
  return ["frei", "teilweise", "streng", "eingeschraenkt"].find((a) => wahl.some((l) => art(l) === a));
}
function lizenztext(text) {
  const kopf = text.slice(0, 4000);
  if (/GNU AFFERO GENERAL PUBLIC|SPDX-License-Identifier:\s*AGPL/i.test(kopf)) return "AGPL";
  if (/GNU LESSER GENERAL PUBLIC|SPDX-License-Identifier:\s*LGPL/i.test(kopf)) return "LGPL";
  if (/GNU GENERAL PUBLIC LICENSE|SPDX-License-Identifier:\s*GPL|@license\s+GPL|licensed under (?:the )?GPL/i.test(kopf)) return "GPL";
  if (/Server Side Public License/i.test(kopf)) return "SSPL";
  return kopf.match(/PolyForm[\w -]*|Business Source License|Commons Clause|Attribution-NonCommercial/i)?.[0] ?? null;
}
const eigeneDatei = alle.find((d) => /^(LICEN[CS]E|COPYING)(\..+)?$/i.test(d));
const eigenePaketangabe = (() => { try { return JSON.parse(inhalte.get("package.json")).license ?? ""; } catch { return ""; } })();
// Kurzform im Kopfkommentar, z. B. „/*! teil.js | GPL-3.0-only */“; bei Wahlmöglichkeit (MIT oder GPL) kein Fund
function lizenzkopf(text) {
  const k = text.match(/^\uFEFF?(?:#!.*\n)?\s*(\/\*[\s\S]*?\*\/|(?:\/\/.*(?:\n|$))+|(?:#.*(?:\n|$))+|<!--[\s\S]*?-->)/)?.[1].slice(0, 1500) ?? "";
  if (/\b(MIT|BSD|Apache|ISC|MPL)\b/.test(k)) return null;
  // Lizenzzeile (/*! … */ oder „licensed under …“), nicht jede Erwähnung in einem erklärenden Kommentar
  return (k.startsWith("/*!") ? k.match(/\b(AGPL|LGPL|GPL|SSPL)/) : k.match(/\b(?:licen[sc]ed?|released|distributed|Lizenz)\b[^\n(]{0,30}?\b(AGPL|LGPL|GPL|SSPL)/i))?.[1] ?? null;
}
const eigene = (eigeneDatei && lizenztext(inhalte.get(eigeneDatei) ?? "")) || eigenePaketangabe;
const eigeneStreng = STRENG.test(eigene);
if (!eigeneDatei) fund("Hinweis", "Keine Lizenzdatei", "LICENSE fehlt", "Ohne Lizenz darf niemand anderes das Projekt nutzen oder ändern. Das kann Absicht sein.", "Bewusst entscheiden: offen (z. B. MIT) oder „alle Rechte vorbehalten“.");
function lizenzfund(name, lizenz, stelle) {
  const art = lizenzart(lizenz);
  if (art === "streng" && !eigeneStreng) fund("kritisch", `Lizenz passt nicht: ${name} (${lizenz})`, stelle,
    "Wer das ausliefert, muss das ganze Programm unter derselben Lizenz mit Quelltext weitergeben. Sonst drohen Unterlassung und Kosten.", "Baustein durch einen mit freier Lizenz ersetzen oder das Projekt unter dieselbe Lizenz stellen.");
  if (art === "eingeschraenkt") fund("wichtig", `Eingeschränkte Lizenz: ${name} (${lizenz})`, stelle,
    "Erlaubt meist keine geschäftliche oder keine konkurrierende Nutzung.", "Lizenztext lesen und mit dem Zweck des Projekts vergleichen, sonst ersetzen.");
}
const ohneLizenz = [];
for (const lock of alle.filter((d) => basename(d) === "package-lock.json")) {
  let pakete;
  try { pakete = JSON.parse(inhalte.get(lock)).packages ?? {}; } catch { offen.push(`Lizenzen aus ${lock}: nicht lesbar`); continue; }
  for (const [p, info] of Object.entries(pakete)) {
    if (!p.includes("node_modules/") || info.dev || info.link) continue;
    const name = p.split("node_modules/").at(-1);
    let lizenz = info.license;
    if (!lizenz) try { const j = JSON.parse(readFileSync(join(wurzel, dirname(lock), p, "package.json"), "utf8")); lizenz = j.license?.type ?? j.license ?? j.licenses?.map((l) => l.type).join(" OR "); } catch { /* nicht installiert */ }
    if (!lizenz) ohneLizenz.push(name); else lizenzfund(name, lizenz, lock);
  }
}
if (ohneLizenz.length) fund("Hinweis", "Bausteine ohne Lizenzangabe", ohneLizenz.slice(0, 10).join(", ") + (ohneLizenz.length > 10 ? ` und ${ohneLizenz.length - 10} weitere` : ""), "Ohne Angabe ist die Nutzung nicht geklärt.", "Auf der Seite des Bausteins nachsehen.");
const ziel = { win32: "x86_64-pc-windows-msvc", darwin: "aarch64-apple-darwin" }[process.platform] ?? "x86_64-unknown-linux-gnu";
for (const toml of alle.filter((d) => basename(d) === "Cargo.toml" && existsSync(join(wurzel, dirname(d), "Cargo.lock")))) {
  const r = lauf("cargo", ["metadata", "--format-version", "1", "--locked", "--offline", "--filter-platform", ziel, "--manifest-path", join(wurzel, toml)]);
  try {
    const m = JSON.parse(r.stdout), selbst = new Set(m.workspace_members);
    for (const p of m.packages) if (!selbst.has(p.id) && p.license) lizenzfund(p.name, p.license.replaceAll("/", " OR "), toml);
  } catch { offen.push(`Lizenzen der Rust-Bausteine in ${toml}: erst nach einem Bau lesbar`); }
}
for (const [d, text] of inhalte) {
  if (d === eigeneDatei) continue;
  const datei = /(^|\/)(LICEN[CS]E|COPYING)[^/]*$/i.test(d), code = /\.(m?[jt]sx?|css|py|rs|swift|c|cc|cpp|h|html)$/i.test(d);
  const lizenz = (datei || code) && (datei ? lizenztext(text) : lizenztext(text.slice(0, 1500)) ?? lizenzkopf(text));
  if (lizenz) lizenzfund(datei ? dirname(d) : basename(d), lizenz, d);
}
for (const d of alle.filter((d) => /\.(ttf|otf|woff2?|ttc)$/i.test(d) && /(^|[\\/])(SF[-_ ]?(Pro|Compact|Mono|UI)|SFNS|NewYork|segoe|segui|seguisb|calibri|helveticaneue|arial|tahoma|verdana)/i.test(d)))
  fund("wichtig", "Systemschrift wird mitgeliefert", d, "Apple und Microsoft erlauben das Weitergeben ihrer Schriften nicht.", "Schrift mit freier Lizenz (SIL OFL) nehmen oder nur die Systemschrift ansprechen.");

// ---------- Website ----------
const html = (seite ? seitendateien : alle.filter((d) => !/(^|\/)(tests?|fixtures?|coverage|vorlagen|templates?)\//i.test(d))).filter((d) => /\.html?$/i.test(d) && inhalte.has(d));
const istApp = alle.some((d) => /(^|\/)(tauri\.conf\.json|capacitor\.config\.\w+|project\.yml)$|\.xcodeproj\//.test(d)) || /"electron"/.test(inhalte.get("package.json") ?? "");
if (html.length) {
  const quelltext = [...inhalte].filter(([d]) => /\.(html?|[jt]sx?|mjs|vue|svelte|astro|md)$/i.test(d) && !/(^|\/)(node_modules|docs|werkzeug)\//.test(d) && !/^(README|CHANGELOG|CLAUDE)/i.test(d));
  const pflicht = [
    ["Impressum", /impressum|imprint|anbieterkennzeichnung|rechtliches/i, "In Deutschland für fast jede öffentliche Seite vorgeschrieben. Fehlt es, drohen Abmahnung oder Bußgeld."],
    ["Datenschutzerklärung", /datenschutz|privacy/i, "Pflicht, sobald Daten verarbeitet werden. Das beginnt bei der IP-Adresse der Besucher."],
  ];
  // Links auf Seiten und Dateien, die es nicht gibt
  const tot = [];
  for (const d of html) for (const m of inhalte.get(d).matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)=["']([^"'#?{}$<>]+)/gi)) {
    const ziel = decodeURI(m[1].trim()), absolut = ziel.startsWith("/");
    if (/^([a-z][\w+.-]*:|\/\/)/i.test(ziel) || !ziel) continue;
    if (!/\.\w+$/.test(ziel) && /<script[^>]+type=["']module/i.test(inhalte.get(d))) continue; // Wege innerhalb einer App
    const basis = seite ?? ".";
    // „/repo/seite.html“ liegt bei GitHub Pages im Ordner ohne den ersten Teil
    const orte = absolut ? [join(basis, ziel), join(basis, ziel.replace(/^\/[^/]+/, "")), join("public", ziel)] : [join(dirname(d), ziel), join("public", ziel)];
    if (orte.some((o) => [o, `${o}.html`, join(o, "index.html")].some((x) => existsSync(join(wurzel, x))))) continue;
    if (!seite && alle.some((x) => basename(x) === basename(ziel))) continue; // vor dem Bauen liegt manches woanders
    tot.push([d, ziel]);
  }
  for (const [name, re, folge] of pflicht) {
    const leer = tot.filter(([, z]) => re.test(z));
    if (leer.length && !html.some((d) => re.test(basename(d)))) { fund(istApp ? "Hinweis" : "kritisch", `${name} fehlt`, `${leer[0][0]} verlinkt ${leer[0][1]}, aber die Seite gibt es nicht`, folge, "Seite anlegen."); continue; }
    const da = html.some((d) => re.test(basename(d))) || quelltext.some(([d, t]) => re.test(basename(d)) || re.test(t));
    if (!da) { fund(istApp ? "Hinweis" : "kritisch", `${name} fehlt`, "in keiner Seite gefunden", folge, `Seite anlegen und von überall verlinken. Bleibt das Projekt rein privat, entfällt es.`); continue; }
    const ohne = html.filter((d) => !re.test(inhalte.get(d)) && !/<script[^>]+type=["']module/i.test(inhalte.get(d)) && /<body/i.test(inhalte.get(d)));
    if (ohne.length && !istApp) fund("wichtig", `${name} nicht verlinkt`, ohne.slice(0, 6).join(", "), "Es muss von jeder Seite leicht erreichbar sein.", "Link in den Fuß jeder Seite setzen.");
  }
  const uebrig = tot.filter(([, z]) => !pflicht.some(([, re]) => re.test(z)) || html.some((d) => pflicht.some(([, re]) => re.test(z) && re.test(basename(d)))));
  if (seite && uebrig.length) fund("wichtig", "Links führen ins Leere", [...new Set(uebrig.map(([d, z]) => `${d} → ${z}`))].slice(0, 6).join(", "), "Besucher landen auf einer Fehlerseite, oder Bilder und Aussehen fehlen.", "Datei ergänzen oder Link berichtigen.");
  const platz = html.filter((d) => /\{\{\s*IMPRESSUM_\w+\s*\}\}|\[(?:Name|Vorname|Anschrift|Straße|E-Mail)[^\]]*\]/i.test(inhalte.get(d)));
  if (platz.length) fund(seite ? "wichtig" : "Hinweis", "Platzhalter noch nicht ausgefüllt", platz.join(", "), "Das Impressum wäre so ungültig.", "Angaben als GitHub-Variablen hinterlegen, sie werden beim Veröffentlichen eingesetzt.");
  const mangel = { "ohne Sprachangabe": /<html(?![^>]*\slang=)/i, "ohne Anpassung ans Handy": /^(?![\s\S]*name=["']viewport)/i, "ohne Titel": /^(?![\s\S]*<title>\s*\S)/i, "mit Bildern ohne Beschreibung": /<img(?![^>]*\salt=)[^>]*>/i };
  for (const [was, re] of Object.entries(mangel)) {
    const d = html.filter((h) => /<html/i.test(inhalte.get(h)) && re.test(inhalte.get(h)));
    if (d.length) fund("Hinweis", `Seite ${was}`, d.slice(0, 6).join(", "), "Erschwert Vorlesen, Bedienen oder Finden.", "Ergänzen.");
  }
  const domain = inhalte.get("CNAME")?.trim();
  const hosts = new Map(), merke = (host, d) => { if (host && host !== domain && !/^(localhost|127\.)/.test(host)) hosts.set(host, (hosts.get(host) ?? new Set()).add(d)); };
  for (const [d, t] of inhalte) {
    if (seite && !seitendateien.includes(d)) continue;
    if (/\.html?$/i.test(d)) for (const m of t.matchAll(/<(?:script|img|iframe|video|audio|source|embed)\b[^>]*?\ssrc=["'](?:https?:)?\/\/([^/"'?]+)|<link\b(?=[^>]*rel=["'](?:stylesheet|preconnect|preload|modulepreload|icon))[^>]*?\shref=["'](?:https?:)?\/\/([^/"'?]+)/gi)) merke(m[1] ?? m[2], d);
    if (/\.(css|html?)$/i.test(d)) for (const m of t.matchAll(/(?:url\(\s*["']?|@import\s+["'])(?:https?:)?\/\/([^/"')?]+)/gi)) merke(m[1], d);
  }
  for (const [host, wo] of hosts) fund("wichtig", `Abruf bei ${host}`, [...wo].slice(0, 4).join(", "),
    /fonts\.g(oogleapis|static)/.test(host) ? "Schriften von Google schicken die IP-Adresse jedes Besuchers in die USA. Dafür gab es Abmahnwellen." : "Schickt die IP-Adresse jedes Besuchers dorthin, meist ohne Einwilligung.",
    "Datei selbst ausliefern oder erst nach einem Klick laden.");
  const messer = quelltext.filter(([, t]) => /google-analytics\.com|googletagmanager\.com|\bgtag\(|\bfbq\(|static\.hotjar|clarity\.ms/i.test(t)).map(([d]) => d);
  if (messer.length) fund("wichtig", "Besucher werden verfolgt", messer.slice(0, 4).join(", "), "Braucht vorher eine Einwilligung (§ 25 TDDDG).", "Weglassen, oder erst nach einem echten Ja laden.");
}

// ---------- GitHub-Abläufe ----------
for (const [d, t] of inhalte) {
  if (!/^\.github\/workflows\/.+\.ya?ml$/.test(d)) continue;
  if (/^\s*pull_request_target\s*:|\bon:.*pull_request_target/m.test(t) && /actions\/checkout/.test(t)) fund("wichtig", "Ablauf führt fremden Code mit Rechten aus", d, "Ein Fremder könnte über einen Pull Request an die Secrets kommen.", "„pull_request“ statt „pull_request_target“ verwenden.");
  const lose = [...t.matchAll(/^\s*-?\s*uses:\s*([\w.-]+)\/([\w./-]+)@([^\s#]+)/gm)].filter((m) => !["actions", "github"].includes(m[1]) && !/^[0-9a-f]{40}$/.test(m[3])).map((m) => `${m[1]}/${m[2]}`);
  if (lose.length) fund("Hinweis", "Fremde Action ohne feste Version", `${d}: ${[...new Set(lose)].join(", ")}`, "Wird sie übernommen, läuft fremder Code mit den Rechten des Ablaufs.", "Auf eine feste Prüfsumme (40 Zeichen) festlegen.");
}

// ---------- Bericht ----------
if (zuGross) offen.push(`${zuGross} Dateien über 5 MB nicht durchsucht`);
const RANG = ["kritisch", "wichtig", "Hinweis"];
funde.sort((a, b) => RANG.indexOf(a.schwere) - RANG.indexOf(b.schwere));
const zahl = (s) => funde.filter((f) => f.schwere === s).length;
if (alsJson) console.log(JSON.stringify({ ordner: basename(wurzel), dateien: inhalte.size, funde, offen }, null, 1));
else {
  const stand = git ? lauf("git", ["log", "-1", "--format=%h vom %as"]).stdout.trim() : "";
  console.log(`# Prüfskript: ${basename(wurzel)}\n\n${inhalte.size} Textdateien gelesen${stand ? `, Stand ${stand}` : ""}. Kritisch: ${zahl("kritisch")}, wichtig: ${zahl("wichtig")}, Hinweise: ${zahl("Hinweis")}.\n`);
  for (const f of funde) console.log(`- **[${f.schwere}] ${f.titel}**\n  - Stelle: ${f.stelle}\n  - Folge: ${f.folge}\n  - Vorschlag: ${f.vorschlag}`);
  if (!funde.length) console.log("Keine Funde.");
  console.log(`\n## Nicht geprüft\n${offen.map((o) => `- ${o}`).join("\n") || "- nichts ausgelassen"}\n- Ob die Texte im Impressum und in der Datenschutzerklärung stimmen: Das macht der Recht-Prüfer.`);
}
process.exitCode = zahl("kritisch") ? 1 : 0;
