// Stellt zusammen, was in den Release-Entwurf kommt: Installer, Update-Signatur, latest.json und ein Text mit Prüfsumme.
//   node entwurf.mjs <ordner-mit-installer> <zielordner>       braucht GITHUB_REPOSITORY und GITHUB_REF_NAME
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [quelle, ziel] = process.argv.slice(2);
const { GITHUB_REPOSITORY: repo, GITHUB_REF_NAME: marke } = process.env;
if (!quelle || !ziel || !repo || !marke) throw new Error("Es fehlt ein Ordner, GITHUB_REPOSITORY oder GITHUB_REF_NAME");
const installer = readdirSync(quelle).filter((d) => d.endsWith("-setup.exe"));
if (installer.length !== 1) throw new Error(`Genau ein Installer erwartet, gefunden: ${installer.length}`);

const dateien = join(ziel, "dateien");
mkdirSync(dateien, { recursive: true });
// GitHub ersetzt Leerzeichen im Dateinamen durch Punkte; hier schon, damit die Adresse in latest.json stimmt
const name = installer[0].replaceAll(" ", ".");
const pfad = join(quelle, installer[0]);
copyFileSync(pfad, join(dateien, name));

const version = marke.replace(/^v/, "");
if (existsSync(`${pfad}.sig`)) {
  writeFileSync(join(dateien, "latest.json"), JSON.stringify({
    version,
    pub_date: new Date().toISOString(),
    platforms: { "windows-x86_64": { signature: readFileSync(`${pfad}.sig`, "utf8").trim(), url: `https://github.com/${repo}/releases/download/${marke}/${name}` } },
  }, null, 2));
} else console.log("::warning::Keine Update-Signatur gefunden: Installierte Programme erfahren nichts von dieser Version.");

const summe = createHash("sha256").update(readFileSync(pfad)).digest("hex");
writeFileSync(join(ziel, "text.md"), `Installer für Windows (64 Bit).\n\n**Neu:** [hier in ein bis drei Sätzen, was sich für Nutzer ändert]\n\nPrüfsumme (SHA-256): \`${summe}\`\n`);
console.log(`Entwurf für ${version}: ${readdirSync(dateien).join(", ")}`);
