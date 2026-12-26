// Prüft das Launchpad selbst, vor jedem Hochladen. Liest nur.
//   node werkzeug/selbstpruefung.mjs [--privat <liste.txt>]
// --privat: Datei mit Wörtern, die nie öffentlich werden dürfen, eines je Zeile. Sie liegt außerhalb des Repos.
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..");
const fehler = [];
const melde = (datei, text) => fehler.push(`${relative(wurzel, datei).replaceAll("\\", "/")}: ${text}`);
const dateien = readdirSync(wurzel, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name))
  .filter((d) => !/[\\/](\.git|node_modules)[\\/]|[\\/]evals[\\/]results[\\/]/.test(d));
const text = new Map(dateien.filter((d) => !/\.(png|jpe?g|webp|ico)$/i.test(d)).map((d) => [d, readFileSync(d, "utf8")]));

// 1. Nichts Persönliches
const liste = process.argv.indexOf("--privat") > 0 ? process.argv[process.argv.indexOf("--privat") + 1] : null;
const woerter = liste ? readFileSync(liste, "utf8").split(/\r?\n/).map((z) => z.trim()).filter((z) => z && !z.startsWith("#")) : [];
const privat = woerter.length ? new RegExp(`(?<![\\p{L}\\d])(${woerter.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\d])`, "iu") : null;
for (const [d, t] of text) t.split("\n").forEach((zeile, i) => {
  const pfad = zeile.match(/(?<![\w])[A-Z]:[\\/]{1,2}(?:Dev|Users|Daten)\b[^\s"'`]*|\/(?:Users|home)\/(?!runner)[a-z][\w.-]+\//);
  if (pfad) melde(d, `Zeile ${i + 1}: lokaler Pfad ${pfad[0].slice(0, 40)}`);
  for (const m of zeile.matchAll(/[\w.+-]+@([\w-]+\.)+[a-z]{2,}/gi)) if (!/@(example\.(org|com)|beispiel\.de|users\.noreply\.github\.com)$|^git@/i.test(m[0])) melde(d, `Zeile ${i + 1}: E-Mail-Adresse ${m[0]}`);
  const wort = privat?.exec(zeile);
  if (wort) melde(d, `Zeile ${i + 1}: privates Wort „${wort[1]}“`);
});

// 2. Skills und Prüfer: Name, Beschreibung, Länge, Links
for (const [d, t] of text) {
  if (!d.endsWith(".md")) continue;
  for (const m of t.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) if (!existsSync(join(dirname(d), decodeURI(m[1])))) melde(d, `Link führt ins Leere: ${m[1]}`);
  const skill = basename(d) === "SKILL.md", pruefer = basename(dirname(d)) === "agents";
  if (!skill && !pruefer) continue;
  const kopf = t.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const feld = (n) => kopf.match(new RegExp(`^${n}: (.+)$`, "m"))?.[1] ?? "";
  if (feld("name") !== (skill ? basename(dirname(d)) : basename(d, ".md"))) melde(d, "Name passt nicht zum Ordner oder zur Datei");
  if (!feld("description") || feld("description").length > 1024) melde(d, `Beschreibung hat ${feld("description").length} Zeichen, erlaubt sind 1 bis 1024`);
  if (t.split("\n").length > 500) melde(d, "länger als 500 Zeilen");
  if (pruefer && /\b(Write|Edit|Bash|NotebookEdit|PowerShell)\b/.test(feld("tools") || "Write")) melde(d, "Prüfer dürfen nur lesen");
}

// 3. Modellnamen stehen nur an einer Stelle
for (const [d, t] of text) if (/^(skills|agents)/.test(relative(wurzel, d)) && basename(d) !== "modell.md" && /\b(Opus|Sonnet|Haiku|Fable) ?\d/.test(t)) melde(d, "nennt ein bestimmtes Modell; gehört nach skills/pflege/modell.md");

// 4. Version und Änderungsprotokoll passen zusammen
const { version, name } = JSON.parse(text.get(join(wurzel, ".claude-plugin", "plugin.json")));
const neueste = text.get(join(wurzel, "CHANGELOG.md")).match(/^## (\S+)/m)?.[1];
if (neueste !== version) melde(join(wurzel, "CHANGELOG.md"), `oberster Eintrag ${neueste}, das Plugin hat aber Version ${version}`);
if (!JSON.parse(text.get(join(wurzel, ".claude-plugin", "marketplace.json"))).plugins.some((p) => p.name === name)) melde(join(wurzel, ".claude-plugin", "marketplace.json"), "nennt das Plugin nicht");

// 5. Tests und das eigene Prüfskript
const tests = spawnSync(process.execPath, ["--test", "werkzeug/*.test.mjs", "studio/*.test.mjs"], { cwd: wurzel, encoding: "utf8" });
if (tests.status !== 0) fehler.push(`Tests fehlgeschlagen:\n${tests.stdout.split("\n").filter((z) => /^✖|not ok/.test(z)).join("\n")}`);
const skript = spawnSync(process.execPath, [join(wurzel, "skills", "pruefen", "pruefe.mjs"), wurzel, "--json"], { encoding: "utf8" });
try { for (const f of JSON.parse(skript.stdout).funde ?? JSON.parse(skript.stdout)) if (f.schwere === "kritisch") fehler.push(`Prüfskript: ${JSON.stringify(f)}`); } catch { fehler.push(`Prüfskript lief nicht: ${skript.stderr.slice(0, 200)}`); }

// 6. Aufbau des Plugins, falls Claude Code da ist
try { execSync("claude plugin validate --strict .", { cwd: wurzel, encoding: "utf8", stdio: "pipe" }); }
catch (e) { if (/ENOENT|not recognized|nicht gefunden|falsch geschrieben/i.test(`${e.code} ${e.stderr}`)) console.log("Hinweis: Claude Code nicht gefunden, Aufbau nicht geprüft."); else fehler.push(`claude plugin validate:\n${(e.stdout + e.stderr).trim()}`); }

console.log(fehler.length ? `${fehler.length} Fehler\n- ${fehler.join("\n- ")}` : `Alles in Ordnung: ${dateien.length} Dateien geprüft${privat ? "" : ", ohne private Wortliste"}.`);
process.exitCode = fehler.length ? 1 : 0;
