import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { baue } from "./uebersicht.mjs";
import { lies as liesBibliothek, links, name, unterschiede } from "./bibliothek.mjs";

const lies = (d) => readFileSync(new URL(`../${d}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("uebersicht.html ist auf dem Stand der Vorlage und des Profils", () => {
  assert.equal(lies("uebersicht.html"), baue(), "neu bauen mit: node werkzeug/uebersicht.mjs");
});

test("die Übersicht nennt jeden Skill und jeden Agenten", () => {
  const teile = [...readdirSync(new URL("../skills", import.meta.url)), ...readdirSync(new URL("../agents", import.meta.url)).map((d) => d.replace(".md", ""))];
  assert.deepEqual([...lies("uebersicht.html").matchAll(/data-teil="([\w-]+)"/g)].map((m) => m[1]).sort(), teile.sort());
});

test("das Skript der Übersicht ist gültig und jeder Abschnitt gehört zu seinem Bereich", () => {
  const seite = lies("uebersicht.html"), skript = seite.match(/<script type="module">([\s\S]*)<\/script>/)[1];
  const lauf = spawnSync(process.execPath, ["--input-type=module", "--check", "-"], { input: skript, encoding: "utf8" });
  assert.equal(lauf.status, 0, lauf.stderr);
  for (const teil of seite.split('<section class="bereich" id="').slice(1)) {
    const bereich = teil.slice(0, teil.indexOf('"'));
    for (const m of teil.matchAll(/<h2 id="([^"]+)"/g)) assert.ok(m[1].startsWith(`${bereich}/`), `${m[1]} liegt in ${bereich}`);
  }
});

test("Sprungziele kommen ohne Umlaute aus, sonst markiert die Navigation sie nicht", () => {
  for (const [, id] of lies("uebersicht.html").matchAll(/<h2 id="([^"]+)"/g)) assert.match(id, /^[a-z0-9/-]+$/);
});

test("die Bibliothek ist vollständig: Stufe, Adresse, keine Doppelten, Ideen mit Skizze und bekannten Helfern", () => {
  const alle = liesBibliothek().flatMap((t) => t.eintraege), werkzeuge = alle.filter((e) => e.Name), ideen = alle.filter((e) => e.Idee), namen = werkzeuge.map(name);
  assert.ok(werkzeuge.length > 80 && ideen.length > 20);
  assert.equal(new Set(namen).size, namen.length, "jeder Name nur einmal");
  for (const e of werkzeuge) { assert.match(e.Nutzung, /^(frei · .+|Bedingungen · .+|ansehen( · .+)?|ungeklärt)$/, name(e)); assert.ok(e["Wofür"] && links(e).every((l) => l.startsWith("https://")), name(e)); }
  for (const e of ideen) for (const n of e["Hilft dabei"].split(", ")) assert.ok(namen.includes(n), `${e.Idee} nennt ${n}`);
  const skizzen = [...lies("werkzeug/skizzen.js").matchAll(/^    "([^"]+)"\(c/gm)].map((m) => m[1]);
  assert.deepEqual(skizzen.sort(), ideen.map((e) => e.Idee).sort());
});

test("jede Skizze zeichnet zu jedem Zeitpunkt, ohne unmögliche Maße", () => {
  const SKIZZEN = new Function(`${lies("werkzeug/skizzen.js")}; return SKIZZEN;`)(), farben = Object.fromEntries(["ink", "dim", "faint", "line", "accent", "ok", "warn", "tief"].map((n) => [n, "#888"]));
  for (const [idee, zeichne] of Object.entries(SKIZZEN)) for (let t = 0; t < 30; t += .37) {
    let striche = 0;
    const c = new Proxy({}, { set: () => true, get: (_, was) => (...w) => {
      for (const z of w) assert.ok(typeof z !== "number" || Number.isFinite(z), `${idee}: ${String(was)} bei ${t}`);
      if (was === "arc") assert.ok(w[2] >= 0, `${idee}: Radius ${w[2]}`); if (was === "ellipse") assert.ok(w[2] >= 0 && w[3] >= 0, idee);
      striche += /fill|stroke/.test(was); return was === "measureText" ? { width: 9 } : { addColorStop(o) { assert.ok(o >= 0 && o <= 1, idee); } };
    } });
    zeichne(c, t, farben); assert.ok(striche, idee);
  }
});

test("der Abgleich mit GitHub meldet Umzug, Ende, andere Lizenz und Stillstand, sonst nichts", () => {
  const e = { Name: "[X](https://github.com/a/x)", Nutzung: "frei · MIT", Beachten: "" }, gut = { full_name: "a/x", archived: false, license: { spdx_id: "MIT" }, pushed_at: "2026-11-01T00:00:00Z" }, heute = new Date("2026-12-23");
  assert.deepEqual(unterschiede(e, gut, heute), []);
  assert.equal(unterschiede(e, { ...gut, full_name: "b/x", archived: true, license: { spdx_id: "GPL-3.0" }, pushed_at: "2024-01-01T00:00:00Z" }, heute).length, 4);
  assert.deepEqual(unterschiede({ ...e, Nutzung: "frei · CC BY 4.0" }, { ...gut, license: { spdx_id: "CC-BY-4.0" } }, heute), []);
});
