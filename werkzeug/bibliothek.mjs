// Liest skills/gestaltung/bibliothek.md und vergleicht jedes Repo mit GitHub. Ändert nichts.
//   node werkzeug/bibliothek.mjs     braucht die angemeldete GitHub-Befehlszeile „gh“
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

// Jede „## Überschrift“ mit einer Tabelle wird zu { titel, text, eintraege: [{ Spaltenname: Inhalt }] }
export function lies(text = readFileSync(new URL("../skills/gestaltung/bibliothek.md", import.meta.url), "utf8")) {
  return text.replace(/\r\n/g, "\n").split(/^## /m).slice(1).map((teil) => {
    const [titel, ...zeilen] = teil.split("\n");
    const [spalten, , ...reihen] = zeilen.filter((z) => z.startsWith("|")).map((z) => z.split("|").slice(1, -1).map((f) => f.trim()));
    return { titel, text: zeilen.find((z) => z && !z.startsWith("|")), eintraege: reihen.map((r) => Object.fromEntries(spalten.map((s, i) => [s, r[i]]))) };
  });
}
export const name = (e) => e.Name.match(/^\[([^\]]+)\]/)[1];
export const links = (e) => [...e.Name.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);

// Was sich gegenüber der Bibliothek geändert hat, in Alltagssprache
export function unterschiede(eintrag, repo, heute = new Date()) {
  const [, soll] = links(eintrag)[0].split("github.com/"), lizenz = repo.license?.spdx_id, monate = (heute - new Date(repo.pushed_at)) / 2.63e9;
  return [
    repo.full_name.toLowerCase() !== soll.toLowerCase() && `heißt jetzt ${repo.full_name}`,
    repo.archived && "wird nicht mehr gepflegt (archiviert)",
    lizenz && lizenz !== "NOASSERTION" && !eintrag.Nutzung.replaceAll(" ", "-").includes(lizenz) && `Lizenz laut GitHub: ${lizenz}, hier steht: ${eintrag.Nutzung}`,
    monate > 18 && !/ohne Änderung/.test(eintrag.Beachten) && `seit ${Math.floor(monate)} Monaten ohne Änderung`,
  ].filter(Boolean);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const gh = promisify(execFile), repos = lies().flatMap((t) => t.eintraege).filter((e) => e.Name?.includes("](https://github.com/"));
  let funde = 0;
  for (let i = 0; i < repos.length; i += 8) await Promise.all(repos.slice(i, i + 8).map(async (e) => {
    const pfad = links(e)[0].split("github.com/")[1];
    const neu = await gh("gh", ["api", `repos/${pfad}`]).then((r) => unterschiede(e, JSON.parse(r.stdout)), (f) => [/404/.test(f.stderr) ? "gibt es nicht mehr" : `nicht geprüft: ${(f.stderr || f.message).trim().slice(0, 120)}`]);
    for (const n of neu) { funde++; console.log(`- ${name(e)}: ${n}`); }
  }));
  console.log(funde ? `${funde} Auffälligkeiten bei ${repos.length} Repos.` : `Nichts Neues, ${repos.length} Repos geprüft.`);
}
