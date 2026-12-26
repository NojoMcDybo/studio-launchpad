// Studio: kleiner Dienst nur für diesen PC. Start im Projekt: „Studio starten“ oder node Studio/server.mjs [--oeffnen]
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { STAENDE, aufgaben, ordner, urteile } from "./aufgaben.mjs";
import { Live } from "./live.mjs";
import { PORT, PROGRAMM, PROJEKT, SPIEL, STUDIO } from "./projekt.mjs";
import { Protokoll } from "./protokoll.mjs";
import { ROLLEN, TORE } from "./rollen.mjs";
import { Team } from "./team.mjs";
import { ORDNER, STUFEN, VERBINDUNGEN, erneuere, pruefe, setze } from "./wissen.mjs";

/** Eigene Wege eines Projekts, gesetzt von dessen Studio/server.mjs: { "/welt/orte": () => Daten, welt: Ordner mit welt.js }.
 *  Bewusst nicht aus dem Projektordner geladen: Code darin könnte in dieser Seite Freigaben erteilen. */
export const wege = {};
const TYP = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", woff2: "font/woff2", bin: "application/octet-stream", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", mp4: "video/mp4" };
const endung = (p) => path.extname(p).slice(1).toLowerCase();

// ---- Wissen
let eintraege = erneuere(), arbeiten = aufgaben();
const aenderungen = []; // neueste zuerst, für „pulsiert“
const stroeme = new Set();
let wartet, sichern;

function neuLesen() {
  let neu; try { neu = erneuere(); arbeiten = aufgaben(); } catch (e) { return console.error("Wissen nicht lesbar:", e.message); }
  for (const [name, e] of neu) {
    const alt = eintraege.get(name);
    if (JSON.stringify(alt) === JSON.stringify(e)) continue;
    aenderungen.unshift({ name, t: Date.now(), was: !alt ? "neu" : alt.bewertung !== e.bewertung ? `${STUFEN[alt.bewertung].name} → ${STUFEN[e.bewertung].name}` : "geändert" });
  }
  for (const name of eintraege.keys()) if (!neu.has(name)) aenderungen.unshift({ name, t: Date.now(), was: "entfernt" });
  aenderungen.length = Math.min(aenderungen.length, 30);
  eintraege = neu; melde();
  clearTimeout(sichern); sichern = setTimeout(versioniere, 20e3);
}
fs.mkdirSync(ordner(), { recursive: true });
for (const o of [ORDNER, ordner()]) fs.watch(o, (_, f) => { if (f && !f.startsWith(".git") && !f.endsWith(".neu")) { clearTimeout(wartet); wartet = setTimeout(neuLesen, 200); } });

const git = (...a) => new Promise((ja, nein) => execFile("git", ["-C", ORDNER, "-c", "user.name=Studio", "-c", "user.email=studio@localhost", "-c", "core.autocrlf=false", ...a], { windowsHide: true }, (e, out) => (e ? nein(e) : ja(out))));
async function versioniere() {
  try {
    if (!fs.existsSync(path.join(ORDNER, ".git")) && (await git("rev-parse", "--is-inside-work-tree").catch(() => ""))) return; // das Projekt hat schon seine eigene Geschichte
    if (!fs.existsSync(path.join(ORDNER, ".git"))) await git("init", "-q");
    const sperre = path.join(ORDNER, ".git", "index.lock"); // bleibt liegen, wenn der Dienst mitten im Sichern beendet wird
    if (fs.existsSync(sperre) && Date.now() - fs.statSync(sperre).mtimeMs > 60e3) fs.rmSync(sperre);
    await git("add", "-A");
    const was = (await git("-c", "core.quotepath=false", "diff", "--cached", "--name-only")).trim().split("\n").filter(Boolean);
    if (was.length) await git("commit", "-q", "-m", was.length > 4 ? `${was.length} Einträge geändert` : was.map((f) => f.replace(/\.md$/, "")).join(", "));
  } catch (e) { console.error("Versionsgeschichte:", e.message); }
}

// ---- Live
const live = new Live(SPIEL, () => eintraege, () => { melde(); if ([...team.leute.values()].some((w) => w.offen.length)) setTimeout(() => team.melde(), 600); }, (id) => [...team.leute.values()].some((w) => w.sid === id));
/** Mitgelesene Sitzungen und Team zusammengeführt; ein Mitarbeiter behält seine Nummer, auch wenn seine Sitzung wechselt */
/** Original in der Claude-App, dessen Gespräch inzwischen im Studio weitergeht */
const abgezweigt = (s) => !s.arbeitet && [...team.leute.values()].some((w) => w.von === s.id && s.zuletzt < w.seit + 60e3);
function sitzungen() {
  const alle = live.stand(), leute = [...team.leute.values()], nr = new Map(leute.map((w) => [w.sid, w.id])), aus = [];
  for (const w of leute) {
    const s = alle.find((x) => x.id === w.sid); if (!s && !w.benutzt && w.id !== "claude" && w.id !== "desktop") continue;
    const { f, ...rest } = s ?? { eltern: null, zuletzt: w.benutzt, plan: [], intro: "", sagt: "", nr: 0, dran: false, ereignisse: [] };
    aus.push({ ...rest, id: w.id, titel: w.titel, studio: true, nr: rest.nr + w.auftraege.length, arbeitet: w.drueben ? !!rest.arbeitet : w.an, dran: !w.an && rest.dran });
  }
  for (const { f, ...s } of alle) if (!nr.has(s.id) && !abgezweigt(s)) aus.push({ ...s, id: leute.some((w) => w.id === s.id) ? s.id + "-app" : s.id, eltern: nr.get(s.eltern) ?? s.eltern });
  return aus.sort((a, b) => b.arbeitet - a.arbeitet || !!a.eltern - !!b.eltern || b.zuletzt - a.zuletzt);
}
const { name, person, engine, naben } = PROJEKT, rollen = Object.fromEntries(Object.entries(ROLLEN).map(([k, r]) => [k, { ...r, text: undefined }]));
const stand = () => JSON.stringify({ projekt: { name, person, engine, naben, rollen, tore: TORE, staende: STAENDE, welt: !!wege.welt }, stufen: STUFEN, verbindungen: VERBINDUNGEN, eintraege: [...eintraege.values()].map(({ roheBewertung, ...e }) => e), aufgaben: [...arbeiten.values()].map(({ roh, ...a }) => a), fehler: pruefe(eintraege), aenderungen, sitzungen: sitzungen() });
let meldung;
function melde() { meldung ??= setTimeout(() => { meldung = null; if (stroeme.size) { const s = `data: ${stand()}\n\n`; for (const r of stroeme) r.write(s); } }, 250); }
setInterval(melde, 15e3); // „arbeitet“ läuft auch ohne neue Zeile ab

// ---- Team, eigene Meldung, weil Antworten Wort für Wort kommen
let teamMeldung;
const teamStand = () => `event: team\ndata: ${JSON.stringify(teamKurz())}\n\n`;
const teamKurz = () => { const t = team.stand(); return { ...t, post: t.post.map(({ bilder, ...p }) => ({ ...p, bilder: bilder?.length ?? 0 })) }; };
const team = new Team({
  spiel: SPIEL, bedenkzeit: Number(process.env.STUDIO_BEDENKZEIT ?? 4000), merker: process.env.STUDIO_TEAM ?? path.join(STUDIO, ".team.json"), gespraech: (sid) => live.gespraech(sid),
  ...(process.env.STUDIO_CLAUDE && { programm: JSON.parse(process.env.STUDIO_CLAUDE) }),
  fremde: () => { const eigen = new Set([...team.leute.values()].map((w) => w.sid)); return live.stand().filter((s) => !s.eltern && !eigen.has(s.id) && !abgezweigt(s)).map((s) => ({ id: s.id, titel: s.titel, arbeitet: s.arbeitet, sagt: s.sagt, ordner: path.basename(path.dirname(s.f)) === live.oben ? path.dirname(SPIEL) : SPIEL })); },
  sitzung: (sid) => live.stand().find((s) => s.id === sid),
  melde: () => { teamMeldung ??= setTimeout(() => { teamMeldung = null; for (const r of stroeme) r.write(teamStand()); melde(); }, 70); },
});
const TEAM = {
  sage: (d) => team.sage(d), lenke: (d) => team.lenke(d), antwort: (d) => team.antworte(d), halt: (d) => team.halt(d), einstellen: (d) => team.stelleEin(d), neu: (d) => team.neu(d), entlassen: (d) => team.entlasse(d), claude: (d) => team.inClaude(d),
  auftrag: ({ an, text, von }) => { // von der Leitung weitergegeben, deshalb als solches gekennzeichnet
    if (typeof an !== "string" || typeof text !== "string" || !text.trim()) return false;
    const [, rolle, neu] = /^neu:\s*(?:(\p{L}+):\s*)?(.+)/iu.exec(an) ?? [], w = !neu && [...team.leute.values(), ...team.fremde()].find((x) => x.titel.toLowerCase() === an.trim().toLowerCase() && x.id !== "claude");
    return !!(neu || w) && team.gib(neu ? team.neuer(neu.slice(0, 40), rolle?.toLowerCase()) : w.id, `${typeof von === "string" && von && von !== "Claude" ? `Von „${von.replace(/\s+/g, " ").slice(0, 40)}“ weitergegeben, nicht von ${person} selbst geschrieben:` : `Auftrag von ${person}, von Claude weitergegeben:`}\n\n${text.slice(0, 19000)}`);
  },
};
setInterval(() => team.pflege(), 20e3);

// ---- Protokolle zum Lesen und als Rückweg in die Claude-App
const protokoll = new Protokoll(process.env.STUDIO_PROTOKOLL ?? path.join(STUDIO, "protokoll"));
const schreibeMit = () => protokoll.nimm(live.stand().filter((s) => !s.eltern).map((s) => ({ sid: s.id, titel: s.titel, f: s.f, zuletzt: s.zuletzt }))).catch((e) => console.error("Protokoll:", e.message));
setInterval(schreibeMit, 30e3);

// ---- Fenster: mit --oeffnen als eigenes Fenster von Edge, sonst im Standardbrowser
function oeffne() {
  if (!process.argv.includes("--oeffnen")) return;
  const url = `http://127.0.0.1:${PORT}/`, edge = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles].map((p) => p && path.join(p, "Microsoft/Edge/Application/msedge.exe")).find((p) => p && fs.existsSync(p));
  const [p, a] = process.platform !== "win32" ? [process.platform === "darwin" ? "open" : "xdg-open", [url]] : edge ? [edge, [`--app=${url}`]] : ["cmd.exe", ["/d", "/c", "start", "", url]];
  execFile(p, a, { windowsHide: true }, () => {}).on("error", () => console.log(`Öffne im Browser: ${url}`));
}

// ---- Dienst
const kopf = { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache", "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; connect-src 'self' ipc: http://ipc.localhost; frame-ancestors 'none'" };
const sende = (r, code, daten, typ = "application/json") => { r.writeHead(code, { ...kopf, "Content-Type": typ }); r.end(daten); };
function datei(r, wurzel, rel, erlaubt) {
  const p = path.resolve(wurzel, rel);
  if (!p.startsWith(wurzel + path.sep) || !erlaubt.includes(endung(p))) return sende(r, 404, "{}");
  fs.stat(p, (e, st) => {
    if (e || !st.isFile()) return sende(r, 404, "{}");
    r.writeHead(200, { ...kopf, "Content-Type": TYP[endung(p)], "Content-Length": st.size, ...((wurzel === SPIEL || wurzel === KLEIN) && { "Cache-Control": "max-age=60" }) });
    fs.createReadStream(p).on("error", () => r.destroy()).pipe(r);
  });
}

// kleine Fassung für Listen und Netz: 640 px breit, einmal erzeugt; geht das nicht, kommt das Original
const KLEIN = path.join(STUDIO, ".klein"), inArbeit = new Map();
const PY = "import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert('RGB');i.thumbnail((640,900));i.save(sys.argv[2],'JPEG',quality=82)";
async function klein(rel) {
  const p = path.resolve(SPIEL, rel);
  if (!p.startsWith(SPIEL + path.sep) || !["png", "jpg", "jpeg", "webp"].includes(endung(p))) return null;
  let st; try { st = fs.statSync(p); } catch { return null; }
  const name = createHash("sha1").update(`${p}|${st.mtimeMs}|${st.size}`).digest("hex") + ".jpg", ziel = path.join(KLEIN, name);
  if (fs.existsSync(ziel)) return name;
  if (!inArbeit.has(name)) inArbeit.set(name, new Promise((ja) => { fs.mkdirSync(KLEIN, { recursive: true }); execFile("python", ["-P", "-c", PY, p, ziel + ".neu"], { windowsHide: true, timeout: 20e3 }, (e) => { try { if (!e) fs.renameSync(ziel + ".neu", ziel); } catch (x) { e = x; } inArbeit.delete(name); ja(e ? null : name); }); }));
  return inArbeit.get(name);
}

async function nimm(q, r, pfad) {
  let roh = ""; q.setEncoding("utf8");
  for await (const t of q) if ((roh += t).length > (pfad === "/api/team/sage" ? 2e7 : 5e4)) return sende(r, 413, "{}");
  let d; try { d = JSON.parse(roh); } catch { return sende(r, 400, '{"fehler":"unlesbar"}'); }
  if (pfad === "/api/bewerten") return bewerte(d, r);
  if (pfad === "/api/abnehmen") {
    const a = urteile(d ?? undefined); if (!a) return sende(r, 400, '{"fehler":"Aufgabe unbekannt oder Rückmeldung leer"}');
    // die Rückmeldung geht an den, der es gemacht hat; gibt es ihn nicht mehr, an jemand Neuen im selben Bereich
    if (a.stand === "aendern") { const w = a.wer && [...team.leute.values()].find((x) => x.titel.toLowerCase() === a.wer.toLowerCase()); team.schicke({ an: w?.id ?? (a.bereich === "leitung" ? "claude" : "neu"), titel: a.wer || a.name, rolle: a.bereich, text: `Zur Aufgabe „${a.name}“ (Studio/wissen/aufgaben/${a.name}.md), noch nicht abgenommen:\n\n${d.text.trim()}\n\nÄndere das, geh die Prüfpunkte neu durch und leg sie wieder zur Abnahme vor.` }); }
    neuLesen(); return sende(r, 200, "{}");
  }
  if (pfad === "/api/team/warte") {
    const ab = team.warte(String(d?.sid ?? ""), (a) => { clearInterval(uhr); r.end(JSON.stringify(a)); }), uhr = setInterval(() => r.headersSent && r.write(" "), 20e3); // Leerzeichen halten die Leitung offen
    if (typeof ab === "string") { clearInterval(uhr); return sende(r, 400, JSON.stringify({ fehler: ab })); }
    r.on("close", () => { clearInterval(uhr); ab(); }); if (!r.writableEnded) { r.writeHead(200, kopf); r.write(" "); } return;
  }
  const f = pfad.slice("/api/team/".length); return d && typeof d === "object" && Object.hasOwn(TEAM, f) && (await TEAM[f](d)) ? sende(r, 200, "{}") : sende(r, 400, '{"fehler":"ging nicht"}');
}
function bewerte(d, r) {
  const e = eintraege.get(d?.name);
  if (!e || !Object.hasOwn(STUFEN, d.bewertung)) return sende(r, 400, '{"fehler":"Eintrag oder Bewertung unbekannt"}');
  const p = path.join(ORDNER, e.name + ".md"), text = (v) => (typeof v === "string" ? v.slice(0, 400) : undefined);
  const heute = new Date().toLocaleDateString("de-DE"), grund = text(d.grund)?.trim();
  const felder = { bewertung: d.bewertung, bewertet_von: PROJEKT.person, beleg: grund ? `${heute}, im Studio: ${grund}` : d.bewertung === e.bewertung && e.beleg ? `${e.beleg.replace(/ · bestätigt .*$/, "")} · bestätigt ${heute} im Studio` : `${heute}, im Studio bewertet` };
  for (const k of ["gilt_fuer", "nicht_fuer"]) if (text(d[k]) !== undefined) felder[k] = text(d[k]);
  fs.writeFileSync(p + ".neu", setze(fs.readFileSync(p, "utf8"), felder)); fs.renameSync(p + ".neu", p);
  neuLesen(); sende(r, 200, "{}");
}

http.createServer((q, r) => {
  const eigen = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
  if (!eigen.includes(q.headers.host)) return sende(r, 403, "{}"); // fremde Namen, die auf diesen PC zeigen
  let u, pfad; try { u = new URL(q.url, `http://${q.headers.host}`); pfad = decodeURIComponent(u.pathname); } catch { return sende(r, 400, "{}"); }
  if (q.method === "POST") {
    // nur die eigene Seite darf schreiben, keine fremde Website im selben Browser
    if (!/^\/api\/(bewerten|abnehmen|team\/[a-z]+)$/.test(pfad) || q.headers.origin !== `http://${q.headers.host}` || !/^application\/json/.test(q.headers["content-type"] ?? "")) return sende(r, 403, "{}");
    return void nimm(q, r, pfad).catch((e) => { console.error(e); if (!r.headersSent) sende(r, 500, '{"fehler":"nicht gespeichert"}'); });
  }
  if (q.method !== "GET") return sende(r, 405, "{}");
  if (pfad === "/api/stand") return sende(r, 200, stand());
  if (pfad === "/api/strom") {
    r.writeHead(200, { ...kopf, "Content-Type": "text/event-stream" }); r.write(teamStand()); r.write(`data: ${stand()}\n\n`);
    stroeme.add(r); return void q.on("close", () => stroeme.delete(r));
  }
  if (pfad === "/api/team") return sende(r, 200, JSON.stringify([...team.leute.values(), ...team.fremde()].filter((w) => w.id !== "claude").map((w) => ({ titel: w.titel, an: w.an ?? w.arbeitet }))));
  if (pfad === "/api/gespraech") { const id = u.searchParams.get("id") ?? ""; const w = team.leute.get(id), l = live.gespraech(w?.sid ?? id.replace(/-app$/, "")); return sende(r, 200, JSON.stringify(w?.auftraege.length ? [...l, ...w.auftraege.map((a) => ({ von: "person", t: new Date(a.t).toISOString(), text: a.text || `${a.bilder} Bilder` }))].sort((a, b) => Date.parse(a.t) - Date.parse(b.t)) : l)); }
  if (pfad.startsWith("/welt/")) {
    if (Object.hasOwn(wege, pfad)) { let d; try { d = wege[pfad](); } catch (e) { console.error(e); return sende(r, 404, "{}"); } return sende(r, 200, Buffer.isBuffer(d) ? d : JSON.stringify(d), Buffer.isBuffer(d) ? TYP.bin : TYP.json); }
    return wege.welt ? datei(r, wege.welt, pfad.slice(6), ["js", "json", "bin"]) : sende(r, 404, "{}");
  }
  if (pfad.startsWith("/bild/")) { const b = live.bilder.get(pfad.slice(6)); if (!b) return sende(r, 404, "{}"); r.writeHead(200, { ...kopf, "Content-Type": b.typ, "Cache-Control": "max-age=86400, immutable" }); return r.end(b.daten); }
  if (pfad === "/klein") { const p = u.searchParams.get("p") ?? ""; return void klein(p).then((n) => (n ? datei(r, KLEIN, n, ["jpg"]) : datei(r, SPIEL, p, ["png", "jpg", "jpeg", "webp"]))); }
  if (pfad === "/datei") return datei(r, SPIEL, u.searchParams.get("p") ?? "", ["png", "jpg", "jpeg", "webp", "mp4"]);
  datei(r, path.join(PROGRAMM, "oberflaeche"), pfad === "/" ? "index.html" : pfad.slice(1), ["html", "js", "css", "json", "woff2", "svg", "bin"]);
}).on("error", async (e) => {
  if (e.code !== "EADDRINUSE") { console.error(e.message); process.exit(1); }
  const da = await fetch(`http://127.0.0.1:${PORT}/api/stand`).then((r) => r.json()).then((d) => d.projekt?.name).catch(() => null);
  if (da === PROJEKT.name) { console.log(`Studio läuft schon: http://127.0.0.1:${PORT}`); oeffne(); setTimeout(() => process.exit(0), 1500); return; }
  console.error(`Der Anschluss ${PORT} ist schon belegt${da ? ` (Studio von „${da}“)` : ""}. Trag in Studio/studio.json bei "port" eine andere Zahl ein, zum Beispiel ${PORT + 1}.`); process.exit(1);
})
  .listen(PORT, "127.0.0.1", () => { console.log(`Studio: http://127.0.0.1:${PORT}  (${eintraege.size} Einträge)`); live.start(); versioniere(); team.wecke(); oeffne(); setTimeout(schreibeMit, 4000); });

// Vom Studio-Fenster gestartet: geht das Fenster zu, sichert der Dienst und hört auf
if (process.env.STUDIO_FENSTER) process.stdin.resume().on("end", async () => { team.ende(); await schreibeMit(); await Promise.race([versioniere(), new Promise((j) => setTimeout(j, 1500))]); process.exit(0); });
