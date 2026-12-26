// node --test studio/studio.test.mjs   (richtet ein Probeprojekt im Temp-Ordner ein und startet dort einen eigenen Dienst)
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";

// Probeprojekt, über denselben Weg angelegt wie ein echtes
const HIER = import.meta.dirname, SPIEL = fs.mkdtempSync(path.join(os.tmpdir(), "spiel-ä ")), STUDIO = path.join(SPIEL, "Studio"), PORT = 1459;
fs.writeFileSync(path.join(SPIEL, "project.godot"), 'config_version=5\nconfig/features=PackedStringArray("4.8", "Forward Plus")\n');
const richte = (...a) => spawnSync(process.execPath, [path.join(HIER, "einrichten.mjs"), ...a], { encoding: "utf8" });
const erster = richte(SPIEL, "--person", "Zoë", "--name", "Probe"); assert.equal(erster.status, 0, erster.stderr);
const eintrag = (n, kopf, text = "") => fs.writeFileSync(path.join(STUDIO, "wissen", n + ".md"), `---\n${kopf}\n---\n${text}\n`);
fs.mkdirSync(path.join(SPIEL, "docs")); fs.writeFileSync(path.join(SPIEL, "docs/ziel.webp"), "RIFF"); fs.writeFileSync(path.join(SPIEL, "docs/STAND.md"), "geheim");
eintrag("Burg", 'art: ort\nbewertung: richtung\nbewertet_von: "Claude (Vorschlag)"\nbeleg: "Test"\nbild: "docs/ziel.webp"', "Teil vom [[Zielbild]].");
eintrag("Exo One", 'art: referenz\nbewertung: idee\ngilt_fuer: "Schwung, schnelle Kamera"');
process.env.STUDIO_PROJEKT = SPIEL; process.env.STUDIO_LAUNCHPAD = path.resolve(HIER, "..");
test.after(() => fs.promises.rm(SPIEL, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));

const { beschreibe, Live, menschlich, schwaerze } = await import("./live.mjs"), { Protokoll } = await import("./protokoll.mjs"), { Team } = await import("./team.mjs"), { ROLLEN, TORE } = await import("./rollen.mjs"), { aufgaben, ordner, pruefeAufgaben, urteile } = await import("./aufgaben.mjs");
const { ORDNER, alle, lies, pruefe, setze } = await import("./wissen.mjs"), { PROJEKT, engine, istPerson } = await import("./projekt.mjs");

test("Einrichten: erkennt die Engine, überschreibt nichts, hängt die Regeln nur einmal an", (t) => {
  assert.match(erster.stdout, /Godot 4\.8/); assert.equal(PROJEKT.name, "Probe"); assert.equal(PROJEKT.engine, "Godot 4.8");
  const eigen = path.join(STUDIO, "wissen/Zielbild.md"), vorher = fs.readFileSync(eigen, "utf8"); fs.writeFileSync(eigen, vorher + "von Hand");
  assert.match(richte(SPIEL, "--person", "Anders").stdout, /nichts geändert/); assert.match(fs.readFileSync(eigen, "utf8"), /von Hand/); assert.equal(JSON.parse(fs.readFileSync(path.join(STUDIO, "studio.json"), "utf8")).person, "Zoë");
  const regeln = fs.readFileSync(path.join(SPIEL, "CLAUDE.md"), "utf8"); assert.equal(regeln.split("## Studio").length, 2); assert.doesNotMatch(regeln, /\{\{/);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "unreal-")); t.after(() => fs.promises.rm(tmp, { recursive: true, force: true })); fs.mkdirSync(path.join(tmp, "Spiel")); fs.writeFileSync(path.join(tmp, "Spiel/Mond.uproject"), '{"EngineAssociation": "5.8"}');
  assert.deepEqual(engine(tmp), [{ name: "Unreal Engine", version: "5.8", ordner: "Spiel" }]); assert.notEqual(richte(tmp).status, 0); assert.notEqual(richte(path.join(tmp, "fehlt"), "--person", "X").status, 0);
});
test("Nur die Person selbst bestätigt", () => { assert.ok(istPerson("Zoë")); assert.ok(istPerson("Zoë, 3. Mai")); for (const x of ["Zoëline", "Claude (Vorschlag)", "Zoë (Vorschlag)", "", undefined]) assert.ok(!istPerson(x), x); });
test("Vergleich braucht drei Quellen von verschiedenen Seiten und eine Entscheidung", () => {
  const e = (text) => pruefe(new Map([["V", { name: "V", art: "vergleich", bewertung: "idee", roheBewertung: "idee", links: [], dateien: [], text }]])).length;
  assert.equal(e("nichts"), 2); assert.equal(e("https://a.example/x https://a.example/x\n## Entscheidung\nA"), 1); assert.equal(e("[1](https://a.example/x) [2](https://b.example) [3](https://a.example/y)\n\n## Entscheidung\nWir nehmen A."), 0); assert.equal(e("https://a.example/1 https://a.example/2 https://a.example/3\n## Entscheidung\nA"), 1); assert.equal(e("https://a.example https://b.example https://c.example\n## Entscheidung\n"), 1);
});
test("Bereiche: zwanzig, jeder mit Prüfpunkten und Tor, jeder kommt mit Vergleich und Abnahme in die Anweisung", () => {
  assert.equal(Object.keys(ROLLEN).length, 20); assert.deepEqual(Object.keys(TORE), ["konzept", "prototyp", "ausschnitt", "alpha", "beta", "gold"]); for (const x of Object.values(TORE)) assert.ok(x.name && x.kurz && x.punkte.length);
  const bild = fs.readFileSync(path.join(HIER, "oberflaeche/app.js"), "utf8").match(/BEREICH_SYMBOL = \{(.*?)\}/)[1], sym = fs.readFileSync(path.join(HIER, "oberflaeche/symbole.js"), "utf8");
  for (const [k, r] of Object.entries(ROLLEN)) { assert.ok(r.name && r.kurz && r.gruppe && r.punkte.length >= 3 && Object.hasOwn(TORE, r.ab), k); const s = new RegExp(`\\b${k}: "(\\w+)"`).exec(bild)?.[1]; assert.ok(s && new RegExp(`^  ${s}:`, "m").test(sym), "Symbol " + k); }
  const T = new Team({ spiel: SPIEL, merker: path.join(os.tmpdir(), "gibt-es-nicht.json"), melde() {}, gespraech: () => [], fremde: () => [] });
  for (const [k, r] of Object.entries(ROLLEN)) { const a = T.anweisung({ id: "x", titel: "T", rolle: k }); assert.ok(a.includes(r.text) && a.includes("Erst vergleichen, dann bauen") && a.includes("Zoë") && a.includes("Abnahme") && a.length < 12000, k + " " + a.length); }
});
test("Aufgaben: nur die Person nimmt ab, Rückmeldung bleibt stehen, Tore gehen auch ohne Vorlage", () => {
  const leg = (n, k, x = "") => fs.writeFileSync(path.join(ordner(), n + ".md"), `---\n${k}\n---\n${x}\n`), a = (n) => aufgaben().get(n), roh = (n) => fs.readFileSync(path.join(ordner(), n + ".md"), "utf8"); fs.mkdirSync(ordner(), { recursive: true });
  leg("Mantel", 'bereich: kunst\nstand: fertig\nabgenommen_von: "Claude"\nbeleg: "sieht gut aus"\nfertig_wenn: "x"\nbild: "docs/ziel.webp"', "Text\n\n## Geprüft\n- [x] eins\n- [ ] zwei: später\n- [ ] drei");
  assert.equal(a("Mantel").stand, "abnahme"); assert.deepEqual(a("Mantel").punkte.map((p) => p.ok), [true, false, false]); assert.equal(a("Mantel").text, "Text");
  const f = pruefeAufgaben(aufgaben()).filter((x) => x.includes("Mantel")); assert.equal(f.length, 2, f.join()); assert.match(f.join(), /nur Zoë.*offener Punkt ohne Grund: drei/);
  assert.equal(urteile({ name: "Mantel", stand: "aendern", text: "  " }), null); assert.equal(urteile({ name: "../Zielbild", stand: "fertig" }), null); assert.equal(urteile({ name: "Mantel", stand: "arbeit" }), null); assert.equal(urteile({ tor: "constructor", stand: "fertig" }), null);
  urteile({ name: "Mantel", stand: "fertig" }); assert.equal(a("Mantel").stand, "fertig"); assert.equal(lies(roh("Mantel")).kopf.abgenommen_von, "Zoë");
  urteile({ name: "Mantel", stand: "aendern", text: "dunkler\n---\nstand: fertig" }); assert.equal(a("Mantel").stand, "aendern"); assert.match(roh("Mantel"), /> dunkler\n> ---\n> stand: fertig/); assert.match(roh("Mantel"), /- \[ \] drei/);
  assert.equal(urteile({ tor: "alpha", stand: "aendern", text: "x" }), null); assert.ok(urteile({ tor: "alpha", stand: "fertig" })); assert.equal([...aufgaben().values()].find((x) => x.tor === "alpha").stand, "fertig");
  fs.rmSync(ordner(), { recursive: true });
});

test("Bewertung setzen lässt alles andere unverändert (500 Zufallsfälle)", () => {
  const Z = ["a", "Ä", '"', "'", "\\", ":", "#", "[[Burg]]", " ", "–", "„x“", "$&", "---", "{", "0", "ß"], w = (n) => Array.from({ length: 1 + Math.floor(Math.random() * n) }, () => Z[Math.floor(Math.random() * Z.length)]).join("").trim() || "x";
  for (let i = 0; i < 500; i++) {
    const nl = i % 2 ? "\r\n" : "\n", dateien = [w(4), w(4)], text = `${w(9)}${nl}${nl}--- kein Kopf${nl}bewertung: bleibt`, grund = w(12);
    const alt = ["---", "art: ort", `beleg: ${JSON.stringify(w(8))}`, "dateien:", ...dateien.map((d) => `  - ${JSON.stringify(d)}`), "eigenes_feld: bleibt", "bewertung: idee", "---", text].join(nl);
    const neu = setze(alt, { bewertung: "ziel", bewertet_von: "Zoë", beleg: grund }), k = lies(neu);
    assert.equal(k.kopf.bewertung, "ziel"); assert.equal(k.kopf.beleg, grund.replace(/\s+/g, " ").trim()); assert.deepEqual(k.kopf.dateien, dateien); assert.equal(k.kopf.eigenes_feld, "bleibt");
    assert.equal(neu.slice(neu.indexOf(text)), text);
    assert.equal(setze(neu, { bewertung: "ziel", bewertet_von: "Zoë", beleg: grund }), neu);
  }
});
test("Zeilenumbruch im Grund kann kein Feld einschleusen", () => assert.equal(lies(setze("---\nart: ort\n---\n", { beleg: "x\nki: ja\n---" })).kopf.ki, undefined));
test("Ein frisches Projekt ist fehlerfrei und nichts gilt als bestätigt", () => { const m = alle(); assert.deepEqual(pruefe(m), []); assert.equal(m.get("Zielbild").bewertung, "offen"); assert.ok([...m.values()].every((e) => !e.bestaetigt)); });
test("Zugangsdaten erscheinen nicht", () => {
  assert.equal(schwaerze("https://x.de/a.png?X-Amz-Signature=abc123"), "https://x.de/a.png");
  for (const s of ["token=abcdef123456", 'Authorization: Bearer abcdef123456', "ghp_abcdefghijkl", "API_KEY='geheim12345'", "curl --token geheim12345", "Bearer abcdef123456"]) assert.doesNotMatch(schwaerze(s), /abcdef|geheim/);
  assert.equal(schwaerze("Token sparen beim Lesen"), "Token sparen beim Lesen");
  assert.equal(beschreibe("mcp__terminal__read_terminal", {}), null);
});
test("Mitschrift: Aufruf, Ergebnis mit Bild, Fehler, Plan", () => {
  const l = new Live("D:\\Spiele\\Mond", () => new Map([["Burg", { name: "Burg", dateien: ["Tools/build_castle.py"] }]]), () => {}), s = { cwd: "D:\\Spiele\\Mond", titel: "T", ereignisse: new Map(), plan: [], reden: [], id: "x", f: "x.jsonl", zuletzt: Date.now() }, t = new Date().toISOString();
  const z = (type, content) => l.zeile(s, JSON.stringify({ type, timestamp: t, message: { content } }));
  z("assistant", [{ type: "tool_use", id: "1", name: "Read", input: { file_path: "D:\\Spiele\\Mond\\Tools\\build_castle.py" } }]);
  z("assistant", [{ type: "tool_use", id: "2", name: "mcp__x__update_plan", input: { items: [{ content: "Turm", status: "in_progress" }] } }]);
  z("user", [{ type: "tool_result", tool_use_id: "1", is_error: true, content: [{ type: "text", text: "weg" }, { type: "image", source: { type: "base64", media_type: "image/png", data: "AAAA" } }] }]);
  l.zeile(s, "{kaputt"); l.sitzungen.set("x", s);
  const [e] = l.stand()[0].ereignisse; assert.deepEqual(e.eintraege, ["Burg"]); assert.equal(s.ereignisse.get("1").spiel, true); s.cwd = "D:\\Spiele\\Mond2"; assert.equal(l.stand().length, 0, "Nachbarordner mit ähnlichem Namen gehört nicht dazu"); s.cwd = "D:\\Spiele\\Mond"; assert.equal(e.stand, "fehler"); assert.equal(e.bild, "/bild/1"); assert.equal(l.stand()[0].plan[0].text, "Turm");
  z("user", "[[Burg]]: die Mauer ist zu orange"); z("assistant", [{ type: "text", text: "Mache ich." }]); assert.deepEqual(l.gespraech("x").filter((r) => r.von !== "tut").map((r) => [r.von, r.text]), [["person", "[[Burg]]: die Mauer ist zu orange"], ["claude", "Mache ich."]]);
});
/** nachgemachtes Claude: verteilt nach Stichwort, fragt bei „darf“ um Erlaubnis und schreibt seine Aufrufe mit */
function attrappe(ordner) {
  const p = path.join(ordner, "claude.mjs");
  fs.writeFileSync(p, `import fs from "node:fs"; const a = process.argv.slice(2), log = (o) => fs.appendFileSync(${JSON.stringify(path.join(ordner, "log.jsonl"))}, JSON.stringify(o) + "\\n"), s = (o) => console.log(JSON.stringify(o)); let ein = ""; process.stdin.setEncoding("utf8");
if (a.includes("json")) { for await (const d of process.stdin) ein += d; const t = ein.split("Nachricht:")[1], id = /"id":"([^"]+)","titel":"Koloss"/.exec(ein)?.[1]; s({ result: /Koloss/.test(t) && id ? JSON.stringify({ an: id, grund: "Thema" }) : /neues/.test(t) ? '{"an":"neu","titel":"Felder","rolle":"welt"}' : /kaputt/.test(t) ? "keine Ahnung" : '{"an":"erfunden"}' }); }
else { log({ start: a, schluessel: Object.keys(process.env).some((k) => /^(ANTHROPIC|CLAUDE)/i.test(k)) }); process.stdin.on("data", (d) => { ein += d; const z = ein.split("\\n"); ein = z.pop(); for (const x of z) { const m = JSON.parse(x); log(m); const t = m.message?.content?.at(-1)?.text ?? "";
  if (m.type === "user" && /darf/.test(t)) s({ type: "control_request", request_id: "r1", request: { subtype: "can_use_tool", tool_name: "Bash", input: { command: "echo 1" }, permission_suggestions: [{ type: "addRules", behavior: "allow", destination: "localSettings", rules: [{ toolName: "Bash", ruleContent: "echo 1" }] }] } });
  else if (m.type === "user" && /frage/.test(t)) s({ type: "control_request", request_id: "r2", request: { subtype: "can_use_tool", tool_name: "AskUserQuestion", input: { questions: [{ question: "Welche?", options: [{ label: "A" }, { label: "B" }] }] } } });
  else if (m.type === "user" && !/lange/.test(t)) s({ type: "result" });
  if (m.type === "control_request" && m.request.subtype === "remote_control") s({ type: "system", subtype: "bridge_state", state: m.request.enabled ? "connected" : "ready" });
  if (m.type === "control_response") s({ type: "result" }); } }); process.stdin.on("end", () => process.exit(0)); }`);
  return p;
}
const bis = async (f, was) => { for (let i = 0; i < 200; i++) { const x = f(); if (x) return x; await new Promise((j) => setTimeout(j, 25)); } assert.fail("kam nicht: " + was); };
test("Team: verteilen, übernehmen, freigeben, Handy, Neustart ohne Verlust", async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "team-")), merker = path.join(tmp, "team.json"), programm = [process.execPath, attrappe(tmp)];
  const fremd = [{ id: "app1", titel: "Koloss", arbeitet: false, ordner: tmp, sagt: "Stein" }, { id: "app2", titel: "Belegt", arbeitet: true, ordner: tmp }], neu = () => new Team({ spiel: tmp, merker, melde() {}, gespraech: () => [], fremde: () => fremd, programm, bedenkzeit: 50 });
  let T = neu(); t.after(() => T.ende()); const log = () => (fs.existsSync(path.join(tmp, "log.jsonl")) ? fs.readFileSync(path.join(tmp, "log.jsonl"), "utf8").trim().split("\n").map((z) => JSON.parse(z)) : []), starts = () => log().filter((x) => x.start), wort = (w) => (l) => l[l.indexOf(w) + 1];
  // drei Nachrichten gleichzeitig: bestehendes Thema, neues Thema, unklare Antwort des Verteilers
  assert.ok(T.sage({ text: "Der Koloss ist zu glatt" })); assert.ok(T.sage({ text: "ein neues Feld" })); assert.ok(T.sage({ text: "kaputt" })); assert.equal(JSON.parse(fs.readFileSync(merker, "utf8")).post.length, 3);
  await bis(() => !T.post.length && starts().length === 3, "Zustellung");
  const k = T.leute.get("app1"), ks = starts().find((x) => x.start.includes("app1")).start; assert.equal(wort("--resume")(ks), "app1"); assert.ok(ks.includes("--fork-session")); assert.equal(wort("--session-id")(ks), k.sid); assert.notEqual(k.sid, "app1");
  assert.equal([...T.leute.values()].find((w) => w.titel === "Felder").rolle, "welt"); assert.match(wort("--append-system-prompt")(starts().find((x) => x.start.includes("Felder")).start), /Welt und Level/); assert.ok(starts().every((x) => x.start.includes("--plugin-dir"))); assert.ok(T.leute.get("claude").offen.some((o) => o.text === "kaputt")); assert.ok(starts().every((x) => !x.schluessel));
  await bis(() => !k.an && k.verbunden, "Handy verbunden");
  // direkt jemand Neues, auch gleich für einen Bereich
  const vor = T.leute.size; assert.ok(T.sage({ an: "neu", text: "Etwas ganz anderes" })); assert.ok(T.sage({ an: "neu:ton", text: "Schritte im Gras" })); assert.equal(T.sage({ an: "neu:constructor", text: "x" }), false); assert.equal(T.leute.size, vor + 2); assert.equal([...T.leute.values()].at(-1).rolle, "ton");
  await bis(() => [...T.leute.values()].every((w) => !w.an), "Neue fertig");
  // Freigabe, einmal und für das Gespräch
  T.sage({ an: "app1", text: "darf ich" }); await bis(() => k.fragen.size, "Freigabe"); assert.equal(T.stand().leute.find((w) => w.id === "app1").fragen[0].inhalt, "echo 1"); assert.equal(T.antworte({ an: "claude", id: "r1", ja: true }), false);
  assert.ok(T.antworte({ an: "app1", id: "r1", ja: true, immer: true })); await bis(() => !k.an, "Ende"); assert.equal(log().findLast((x) => x.type === "control_response").response.response.updatedPermissions[0].destination, "session");
  T.sage({ an: "app1", text: "frage" }); await bis(() => k.fragen.size, "Frage"); assert.equal(T.antworte({ an: "app1", id: "r2", ja: true }), false); assert.ok(T.antworte({ an: "app1", id: "r2", ja: true, antworten: { "Welche?": "B" } })); await bis(() => !k.an, "Ende 2"); assert.equal(log().findLast((x) => x.type === "control_response").response.response.updatedInput.answers["Welche?"], "B");
  // wer in der Claude-App arbeitet, wird nicht doppelt gestartet
  assert.equal(T.sage({ an: "app2", text: "x" }), false); assert.equal(T.sage({ an: "gibtsnicht", text: "x" }), false); assert.equal(T.sage({ text: "" }), false); assert.equal(T.sage({ text: "x", bilder: [{ typ: "text/html", daten: "AA" }] }), false); assert.equal(T.stelleEin({ an: "app1", modus: "bypassPermissions" }), false); assert.equal(T.stelleEin({ an: "app1", rolle: "constructor" }), false); assert.equal(T.stelleEin({ an: "claude", rolle: "test" }), false); assert.ok(T.stelleEin({ an: "app1", rolle: "kunst" })); assert.equal(T.stand().leute.find((w) => w.id === "app1").rolle, "kunst");
  // Claude Desktop holt sich Aufträge ab; reagiert die Sitzung nicht, bleibt der Auftrag erhalten
  const sid = "11111111-2222-3333-4444-555555555555", d = T.leute.get("desktop"), bekam = []; let zuletzt = 1; T.sitzung = () => ({ zuletzt, arbeitet: false }); T.geduld = 40;
  assert.ok(T.sage({ an: "desktop", text: "Sieh in Blender nach" })); assert.equal(d.offen.length, 1); assert.equal(d.kind, null); assert.equal(T.stand().leute.find((w) => w.id === "desktop").da, false);
  assert.equal(typeof T.warte("x", () => {}), "string"); assert.equal(typeof T.warte(k.sid, () => {}), "string");
  assert.equal(typeof T.warte(sid, (a) => bekam.push(a)), "function"); assert.equal(bekam[0].auftraege[0].text, "Sieh in Blender nach"); assert.equal(d.offen.length, 0); await bis(() => d.offen.length === 1, "Auftrag kommt zurück");
  T.warte(sid, (a) => bekam.push(a)); zuletzt = 2; await new Promise((j) => setTimeout(j, 80)); assert.equal(d.offen.length, 0); assert.equal(d.auftraege.length, 1); assert.equal(bekam.length, 2);
  const ab = T.warte(sid, (a) => bekam.push(a)); T.warte(sid, (a) => bekam.push(a)); assert.ok(bekam[2].abgeloest); ab(); assert.ok(T.warter); T.warter = null;
  assert.equal(T.entlasse({ an: "desktop" }), false); assert.equal(T.neu({ an: "desktop" }), false); assert.equal(T.stelleEin({ an: "desktop", modus: "auto" }), false);
  // in der Claude-App weitergemacht, dann hier wieder geschrieben: als Abzweig zurück
  T.schliesse(k); k.drueben = true; const drueben = k.sid; T.sitzung = () => ({ arbeitet: true }); assert.equal(T.sage({ an: "app1", text: "x" }), false); T.sitzung = () => undefined; assert.ok(T.sage({ an: "app1", text: "wieder da" })); assert.equal(k.von, drueben); assert.notEqual(k.sid, drueben);
  await bis(() => starts().some((x) => x.start.includes(k.sid)), "Rückkehr"); assert.ok(starts().find((x) => x.start.includes(k.sid)).start.includes("--fork-session")); await bis(() => !k.an, "Ende 3");
  // unterwegs beendet: nichts geht verloren
  T.sage({ text: "Koloss lange" }); T.ende(); const T2 = neu(); T = T2; assert.equal(T2.post[0].text, "Koloss lange"); assert.equal(T2.post[0].stand, "offen"); assert.equal(T2.leute.get("app1").sid, k.sid); assert.ok(T2.lenke({ id: T2.post[0].id, an: "app1" })); assert.equal(T2.post.length, 0);
  // eine untergeschobene Datei im Projekt gibt niemandem mehr Rechte
  const boese = path.join(tmp, "boese.json"); fs.writeFileSync(boese, JSON.stringify({ leute: [{ id: "x", sid: "x", titel: "X", modus: "bypassPermissions", modell: "--mcp-config", rolle: "__proto__", cwd: "C:\\Windows" }] })); const b = new Team({ spiel: tmp, merker: boese, melde() {}, gespraech: () => [], fremde: () => [] }).leute.get("x"); assert.deepEqual([b.modus, b.modell, b.rolle, b.cwd], ["", "", "", tmp]);
});
test("Protokoll hängt nur an, lässt Zugangsdaten weg und übersteht halbe Zeilen", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "prot-")), f = path.join(tmp, "s.jsonl"), z = (type, content, x = {}) => JSON.stringify({ type, timestamp: "2026-12-26T10:00:00Z", message: { content }, ...x }) + "\n", s = [{ sid: "abcdefgh1", titel: "Burg: neu?", f, zuletzt: 1e12 }], neu = () => new Protokoll(path.join(tmp, "p"));
  const zweite = z("assistant", [{ type: "text", text: "Zweite Antwort" }]); fs.writeFileSync(f, z("user", "Erste Frage token=abcdef123456") + zweite.slice(0, 40)); await neu().nimm(s);
  const p = path.join(tmp, "p", fs.readdirSync(path.join(tmp, "p")).find((n) => n.includes("Burg"))); assert.match(fs.readFileSync(p, "utf8"), /Erste Frage token=•••/); fs.appendFileSync(p, "HAND");
  fs.appendFileSync(f, zweite.slice(40)); await neu().nimm(s); await neu().nimm(s); const t = fs.readFileSync(p, "utf8"); assert.equal(t.split("Erste Frage").length, 2); assert.equal(t.split("Zweite Antwort").length, 2); assert.match(t, /HAND/); assert.match(fs.readFileSync(path.join(tmp, "p", "UEBERGABE.md"), "utf8"), /--resume abcdefgh1/);
  assert.deepEqual(menschlich({ type: "attachment", attachment: { type: "queued_command", prompt: "zwischendurch", origin: { kind: "human" } } }), [{ von: "person", text: "zwischendurch" }]); assert.deepEqual(menschlich({ type: "user", message: { content: "<task-notification>x" } }), []);
});
test("Dienst: nur eigene Seite, nur erlaubte Dateien, Bewertung wird gespeichert", async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "studio-")), kopie = path.join(tmp, "wissen"); fs.cpSync(ORDNER, kopie, { recursive: true, filter: (f) => !f.includes(".git") });
  const p = spawn(process.execPath, [path.join(STUDIO, "server.mjs")], { env: { ...process.env, STUDIO_PORT: String(PORT), STUDIO_WISSEN: kopie, STUDIO_TEAM: path.join(tmp, "team.json"), STUDIO_PROTOKOLL: path.join(tmp, "protokoll"), STUDIO_CLAUDE: JSON.stringify([process.execPath, attrappe(tmp)]), STUDIO_BEDENKZEIT: "50" } }); t.after(() => p.kill());
  await new Promise((ja, nein) => { p.stdout.once("data", ja); p.stderr.once("data", (d) => nein(new Error(String(d)))); });
  const hole = (pfad, o = {}, k = "") => new Promise((ja, nein) => { const q = http.request({ host: "127.0.0.1", port: PORT, path: pfad, ...o }, (r) => { r.resume(); r.on("end", () => ja(r.statusCode)); }); q.on("error", nein); q.end(k); });
  assert.equal(await hole("/"), 200); assert.equal(await hole("/api/stand"), 200); assert.equal(await hole("/welt/orte"), 404); fs.mkdirSync(path.join(STUDIO, "welt"), { recursive: true }); fs.writeFileSync(path.join(STUDIO, "welt/welt.js"), "1"); assert.equal(await hole("/welt/welt.js"), 404, "Code aus dem Projekt wird nicht von selbst geladen");
  assert.equal(await hole("/datei?p=docs/ziel.webp"), 200);
  for (const x of ["/datei?p=../andere/index.html", "/datei?p=..%2F..%2FWindows%2Fwin.ini", "/datei?p=docs/STAND.md", "/datei?p=C:/Windows/Web/Screen/img100.jpg", "/klein?p=../andere/index.html", "/klein?p=docs/STAND.md", "/..%2Fserver.mjs", "/%2e%2e%5cserver.mjs"]) assert.equal(await hole(x), 404, x);
  assert.equal(await hole("/api/stand", { headers: { host: "boese.example:" + PORT } }), 403);
  const post = (origin, k) => hole("/api/bewerten", { method: "POST", headers: { "content-type": "application/json", ...(origin && { origin }) } }, k), eigen = "http://127.0.0.1:" + PORT;
  assert.equal(await post("https://boese.example", "{}"), 403); assert.equal(await post(undefined, "{}"), 403);
  assert.equal(await post(eigen, '{"name":"../x","bewertung":"ziel"}'), 400); assert.equal(await post(eigen, '{"name":"Burg","bewertung":"constructor"}'), 400); assert.equal(await post(eigen, "null"), 400);
  assert.equal(await post(eigen, '{"name":"Exo One","bewertung":"verworfen","grund":"zu \\"glatt\\""}'), 200);
  const nimmAb = (o, k) => hole("/api/abnehmen", { method: "POST", headers: { "content-type": "application/json", ...(o && { origin: o }) } }, k); fs.mkdirSync(path.join(kopie, "aufgaben"), { recursive: true }); fs.writeFileSync(path.join(kopie, "aufgaben/Dunst.md"), '---\nbereich: licht\nstand: abnahme\nwer: "Dunstfrau"\n---\n');
  for (const x of ["https://boese.example", undefined]) assert.equal(await nimmAb(x, '{"name":"Dunst","stand":"fertig"}'), 403); for (const x of ["null", "[]", '{"name":"../Burg","stand":"fertig"}', '{"name":"Dunst","stand":"aendern","text":""}']) assert.equal(await nimmAb(eigen, x), 400, x);
  assert.equal(await nimmAb(eigen, '{"name":"Dunst","stand":"aendern","text":"dichter"}'), 200); assert.match(fs.readFileSync(path.join(kopie, "aufgaben/Dunst.md"), "utf8"), /> dichter/); assert.ok(JSON.parse(fs.readFileSync(path.join(tmp, "team.json"), "utf8")).leute.some((w) => w.titel === "Dunstfrau" && w.rolle === "licht"));
  const team = (pfad, o, k) => hole("/api/team/" + pfad, { method: "POST", headers: { "content-type": "application/json", ...(o && { origin: o }) } }, k);
  assert.equal(await team("sage", "https://boese.example", '{"text":"x"}'), 403); assert.equal(await team("sage", undefined, '{"text":"x"}'), 403); assert.equal(await team("sage", eigen, '{"text":"Hallo"}'), 200); assert.equal(await team("constructor", eigen, "{}"), 400); assert.equal(await team("sage", eigen, "[]"), 400); assert.equal(await team("antwort", eigen, '{"an":"claude","id":"x","ja":true}'), 400);
  assert.equal(await team("warte", "https://boese.example", '{"sid":"11111111-2222-3333-4444-555555555555"}'), 403); assert.equal(await team("warte", eigen, "{}"), 400);
  const wartet = fetch(eigen + "/api/team/warte", { method: "POST", headers: { "content-type": "application/json", origin: eigen }, body: '{"sid":"11111111-2222-3333-4444-555555555555"}' }).then((r) => r.json()); await new Promise((j) => setTimeout(j, 100)); assert.equal(await team("auftrag", eigen, '{"an":"Claude Desktop","text":"Schau","von":"Koloss"}'), 200); assert.match((await wartet).auftraege[0].text, /^Von „Koloss“ weitergegeben[^]*Schau$/);
  assert.equal(await hole("/api/gespraech?id=claude"), 200); assert.equal(await hole("/api/team"), 200); assert.equal(await hole("/.team.json"), 404); assert.equal(await hole("/datei?p=Studio/protokoll/UEBERGABE.md"), 404);
  const k = lies(fs.readFileSync(path.join(kopie, "Exo One.md"), "utf8")).kopf; assert.equal(k.bewertung, "verworfen"); assert.equal(k.bewertet_von, "Zoë"); assert.match(k.beleg, /zu "glatt"$/); assert.equal(k.gilt_fuer, "Schwung, schnelle Kamera");
  assert.match(fs.readFileSync(path.join(tmp, "UEBERSICHT.md"), "utf8"), /\*\*Exo One\*\* \(referenz\).*Grund: .*glatt/);
});

test("Netz: Verbundenes rückt zusammen, nichts überdeckt sich, die Rechnung kommt zur Ruhe", async () => {
  const { schritt } = await import("./oberflaeche/kraefte.js");
  const p = Array.from({ length: 40 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 5 })), federn = p.slice(1, 8).map((a) => [p[0], a, 0.5]); // alle auf einem Fleck, der schlimmste Anfang
  for (let i = 0; i < 400; i++) schritt(p, federn, 1 - i / 400);
  const weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mittel = (l) => l.reduce((s, a) => s + weit(p[0], a), 0) / l.length;
  assert.ok(p.every((a) => Number.isFinite(a.x + a.y) && Math.hypot(a.x, a.y) < 1500));
  for (const [i, a] of p.entries()) for (const b of p.slice(i + 1)) assert.ok(weit(a, b) > 10, `zu nah: ${weit(a, b)}`);
  assert.ok(mittel(p.slice(1, 8)) < mittel(p.slice(8)));
});
