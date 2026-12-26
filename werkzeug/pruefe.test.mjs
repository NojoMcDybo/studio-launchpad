// Jede Prüfregel einmal mit schlechtem und einmal mit gutem Beispiel. Start: node --test "werkzeug/*.test.mjs"
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const skript = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "pruefen", "pruefe.mjs");
const ordner = [];
after(() => ordner.forEach((o) => rmSync(o, { recursive: true, force: true })));

function projekt(dateien) {
  const o = mkdtempSync(join(tmpdir(), "launchpad-"));
  ordner.push(o);
  schreibe(o, dateien);
  return o;
}
function schreibe(o, dateien) {
  for (const [d, t] of Object.entries(dateien)) { mkdirSync(dirname(join(o, d)), { recursive: true }); writeFileSync(join(o, d), t); }
}
const git = (o, ...a) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=1+test@users.noreply.github.com", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...a], { cwd: o, stdio: "pipe" });
const speichere = (o) => { git(o, "add", "-A"); git(o, "commit", "-qm", "Stand"); };
function pruefe(o, ...a) {
  const r = spawnSync(process.execPath, [skript, o, "--json", "--ohne-netz", ...a], { encoding: "utf8" });
  assert.equal(r.stderr, "");
  const e = JSON.parse(r.stdout);
  return { ...e, code: r.status, hat: (re, schwere) => e.funde.some((f) => re.test(f.titel) && (!schwere || f.schwere === schwere)), text: r.stdout };
}
// erst hier zusammengesetzt, damit in dieser Datei kein Schlüssel steht
const AWS = ["AK", "IA", "QWERTZUIOPASDFGH"].join(""), GH = ["gh", "p_", "aB3dE6gH9jK2mN5pQ8sT1vW4yZ7bC0dF3gH6"].join("");
const SEITE = (inhalt = "", fuss = '<a href="impressum.html">Impressum</a> <a href="datenschutz.html">Datenschutz</a>') =>
  `<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width"><title>Seite</title></head><body><main>${inhalt}</main><footer>${fuss}</footer></body></html>`;
const GUT = { "LICENSE": "MIT License", "index.html": SEITE(), "impressum.html": SEITE("Angaben"), "datenschutz.html": SEITE("Hosting") };

test("sauberes Projekt: keine Funde, Code 0", () => {
  const o = projekt(GUT); git(o, "init", "-q"); speichere(o);
  const e = pruefe(o);
  assert.deepEqual(e.funde, []);
  assert.equal(e.code, 0);
});

test("Schlüssel in Datei: kritisch, Code 1, nicht ausgeschrieben", () => {
  const e = pruefe(projekt({ ...GUT, "app.js": `const zugang = "${AWS}";` }));
  assert.ok(e.hat(/AWS/, "kritisch"));
  assert.equal(e.code, 1);
  assert.ok(!e.text.includes(AWS));
});

test("gelöschter Schlüssel wird im Verlauf gefunden, auch auf anderem Zweig", () => {
  const o = projekt(GUT); git(o, "init", "-q"); speichere(o);
  git(o, "checkout", "-qb", "seitenzweig"); schreibe(o, { "a.js": `"${GH}"` }); speichere(o);
  schreibe(o, { "a.js": "" }); speichere(o); git(o, "checkout", "-q", "-");
  const e = pruefe(o);
  assert.ok(e.hat(/GitHub-Zugang im Git-Verlauf/, "kritisch"));
  assert.ok(!e.text.includes(GH));
});

test("Vermutung: zufälliges Passwort ja, Platzhalter und Verweis nein", () => {
  assert.ok(pruefe(projekt({ ...GUT, "a.js": `password = "${"kX9$vQ2!" + "mZ7pLw4"}"` })).hat(/Möglicher Schlüssel/, "wichtig"));
  assert.ok(!pruefe(projekt({ ...GUT, "a.js": 'password = "dein-passwort-hier"\ntoken: "${{ secrets.TOKEN_FUER_X }}"\nconst secretLabel = "aaaaaaaaaaaaaaaa"' })).hat(/Schlüssel/));
});

test(".env: im Repo kritisch, ausgeschlossen kein Fund, Vorlage kein Fund", () => {
  const o = projekt({ ...GUT, ".env": "ZUGANG=abc\n" }); git(o, "init", "-q");
  assert.ok(pruefe(o).hat(/Datei mit Zugangsdaten/, "wichtig"));
  speichere(o);
  assert.ok(pruefe(o).hat(/Datei mit Zugangsdaten/, "kritisch"));
  const p = projekt({ ...GUT, ".env": "ZUGANG=abc\n", ".env.example": "ZUGANG=abc\n", ".gitignore": ".env\n" }); git(p, "init", "-q"); speichere(p);
  assert.ok(!pruefe(p).hat(/Zugangsdaten/));
});

test("Impressum und Datenschutz: fehlend kritisch, unverlinkt wichtig, in Apps nur Hinweis", () => {
  const ohne = { LICENSE: "MIT License", "index.html": SEITE("Hallo", "") };
  const e = pruefe(projekt(ohne));
  assert.ok(e.hat(/^Impressum fehlt/, "kritisch") && e.hat(/^Datenschutzerklärung fehlt/, "kritisch"));
  assert.ok(pruefe(projekt({ ...GUT, "zwei.html": SEITE("Hallo", "") })).hat(/Impressum nicht verlinkt/, "wichtig"));
  assert.ok(pruefe(projekt({ ...ohne, "src-tauri/tauri.conf.json": "{}" })).hat(/^Impressum fehlt/, "Hinweis"));
});

test("Lizenz im Kopfkommentar einer Datei: GPL kritisch, Wahlmöglichkeit und bloße Erwähnung nicht", () => {
  const mit = (kopf) => pruefe(projekt({ ...GUT, "vendor/teil.js": `${kopf}\nwindow.teil = {};` })).hat(/Lizenz passt nicht: teil\.js/, "kritisch");
  assert.ok(mit("/*! teil.js 2.1 | GPL-3.0-only */") && mit("// Released under the GPLv3"));
  assert.ok(!mit("/* Dual licensed under the MIT or GPL Version 2 licenses. */") && !mit("/** Nach einer Arbeit gerechnet, nicht aus dem Code von teil-x (GPL-3.0). */") && !mit("//! Baut auf teil-y auf (GPL-3.0).") && !mit("/*! teil.js | LGPL-2.1 */"));
});

test("Links ins Leere: Pflichtseite kritisch, andere wichtig, Wege in Apps und Repo-Pfade nicht", () => {
  const { "impressum.html": _, ...ohne } = GUT;
  const e = pruefe(projekt(ohne), "--seite", ".");
  assert.ok(e.hat(/^Impressum fehlt/, "kritisch") && !e.hat(/^Datenschutzerklärung/) && !e.hat(/ins Leere/));
  assert.ok(pruefe(projekt({ ...GUT, "index.html": SEITE('<a href="weg.html">x</a>') }), "--seite", ".").hat(/ins Leere/, "wichtig"));
  const gut = '<a href="./">a</a><a href="/mein-repo/zwei/">b</a><a href="zwei#x">c</a><a href="https://example.org/x.html">d</a><a href="mailto:a@example.org">e</a><img alt="" src="${bild}">';
  assert.ok(!pruefe(projekt({ ...GUT, "index.html": SEITE(gut), "zwei/index.html": SEITE("", '<a href="../impressum">Impressum</a> <a href="../datenschutz.html">Datenschutz</a>') }), "--seite", ".").hat(/Leere|fehlt/));
  assert.ok(!pruefe(projekt({ ...GUT, "index.html": SEITE('<script type="module" src="a.js"></script><a href="/mitglieder">x</a>'), "a.js": "" }), "--seite", ".").hat(/Leere/));
});

test("Platzhalter im Impressum", () => {
  const o = projekt({ ...GUT, "impressum.html": SEITE("{{IMPRESSUM_NAME}}") });
  assert.ok(pruefe(o).hat(/Platzhalter/, "Hinweis"));
  assert.ok(pruefe(o, "--seite", ".").hat(/Platzhalter/, "wichtig"));
});

test("Lizenzen: GPL im MIT-Projekt kritisch, im GPL-Projekt und bei Wahlmöglichkeit nicht", () => {
  const lock = (l, extra = {}) => JSON.stringify({ packages: { "": {}, "node_modules/teil": { license: l, ...extra } } });
  const mit = (l, extra) => pruefe(projekt({ ...GUT, "package-lock.json": lock(l, extra) }));
  assert.ok(mit("GPL-3.0-only").hat(/Lizenz passt nicht: teil/, "kritisch"));
  assert.ok(mit("PolyForm-Noncommercial-1.0.0").hat(/Eingeschränkte Lizenz/, "wichtig"));
  for (const l of ["MIT", "(MIT OR GPL-3.0)", "LGPL-3.0", "Apache-2.0"]) assert.ok(!mit(l).hat(/Lizenz passt|Eingeschränkte/), l);
  assert.ok(!mit("GPL-3.0", { dev: true }).hat(/Lizenz passt/));
  assert.ok(!pruefe(projekt({ ...GUT, LICENSE: "GNU GENERAL PUBLIC LICENSE\nVersion 3", "package-lock.json": lock("GPL-3.0") })).hat(/Lizenz passt/));
  assert.ok(pruefe(projekt({ ...GUT, "vendor/rechner/LICENSE.txt": "GNU GENERAL PUBLIC LICENSE\nVersion 3" })).hat(/vendor\/rechner/, "kritisch"));
});

test("fremde Server: Google Fonts gemeldet, normale Links und Vorschaubild nicht", () => {
  assert.ok(pruefe(projekt({ ...GUT, "s.css": '@import "https://fonts.googleapis.com/css2?family=Inter";' })).hat(/fonts\.googleapis\.com/, "wichtig"));
  assert.ok(pruefe(projekt({ ...GUT, "index.html": SEITE('<script async src="https://cdn.example.org/x.js"></script>') })).hat(/cdn\.example\.org/));
  assert.ok(!pruefe(projekt({ ...GUT, "index.html": SEITE('<a href="https://example.org">Link</a><meta property="og:image" content="https://example.org/a.png">') })).hat(/Abruf/));
});

test("Systemschrift, Benutzerpfad, private E-Mail und gefährlicher Ablauf", () => {
  const e = pruefe(projekt({
    ...GUT, "fonts/SF-Pro-Text.woff2": "x", "a.md": ["C:", "Users", "erika", "Projekt"].join("\\"),
    ".github/workflows/x.yml": "on:\n  pull_request_target:\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@v7\n      - uses: fremd/ding@v1\n",
  }));
  for (const re of [/Systemschrift/, /Pfad mit Benutzername/, /fremden Code mit Rechten/, /ohne feste Version/]) assert.ok(e.hat(re), String(re));
  const o = projekt(GUT); git(o, "init", "-q"); git(o, "add", "-A");
  git(o, "-c", "user.email=erika.muster@example.org", "commit", "-qm", "Stand");
  const m = pruefe(o);
  assert.ok(m.hat(/E-Mail-Adresse/) && !m.text.includes("erika.muster"));
});

test("gebaute Seite wird geprüft, auch wenn Git sie ignoriert", () => {
  const o = projekt({ LICENSE: "MIT License", ".gitignore": "dist/\n", "dist/index.html": SEITE("Hallo", "") }); git(o, "init", "-q"); speichere(o);
  assert.ok(!pruefe(o).hat(/Impressum/));
  assert.ok(pruefe(o, "--seite", "dist").hat(/^Impressum fehlt/, "kritisch"));
});
