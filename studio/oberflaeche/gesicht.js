// Gesichter der Mitarbeiter (Visi, MIT). Farbe und Figur = wer, Gefühl und Haltung = was gerade passiert.
// Je Mitarbeiter wird nur einmal gerechnet; jede Stelle, an der er zu sehen ist, zeigt eine Kopie davon.
import { createVisi, mount, schlange } from "./bib/visi.js";
import { S, el } from "./app.js";

const FARBEN = [["#ffb08a", "#ff6a5c", "#b3243f"], ["#b9f0ff", "#48b4f5", "#2453c9"], ["#e3f59a", "#6fce6a", "#1b7a5a"], ["#ffd3f4", "#d977e8", "#7431b8"], ["#fff0a6", "#ffb63d", "#d9641c"], ["#b5fff0", "#35cdbd", "#0c6f86"], ["#ffc4cf", "#f5648f", "#8f2470"], ["#d5d0ff", "#8d82f7", "#3f35b0"], ["#f4e3cf", "#c99b6c", "#7a4b2c"], ["#e8eef5", "#9fb3c8", "#4b6078"]];
const FIGUREN = ["visitor", "sprout", "lantern", "flame", "sentinel", "keeper", "warden"];
const CLAUDE = ["#ffe2b8", "#f59a55", "#c4472c"]; // das Gesicht im Chat
const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), G = new Map(), ansichten = new Set(), maus = { x: innerWidth / 2, y: innerHeight / 2 };
let nummern; try { nummern = JSON.parse(localStorage.getItem("gesichter")) ?? {}; } catch { nummern = {}; }
/** feste Nummer je Sitzung, damit jeder seine Farbe behält */
function nummer(id) { if (!(id in nummern)) { nummern[id] = (Math.max(-1, ...Object.values(nummern)) + 1) % 70; const k = Object.keys(nummern); if (k.length > 60) delete nummern[k[0]]; localStorage.setItem("gesichter", JSON.stringify(nummern)); } return nummern[id]; }
export const farbe = (id) => (id === "claude" ? CLAUDE : FARBEN[nummer(id) % FARBEN.length])[1];

const stall = el("div.stall", { "aria-hidden": "true" }); document.body.append(stall);
function hole(id) {
  let g = G.get(id); if (g) return g;
  const nr = id === "claude" ? 0 : nummer(id), f = id === "claude" ? CLAUDE : FARBEN[nr % FARBEN.length];
  const visi = createVisi({ figure: id === "claude" ? "visitor" : FIGUREN[nr % FIGUREN.length], restingMood: "calm", followPointer: false, colours: { feelings: Object.fromEntries(["calm", "warm", "curious", "unsure", "delighted", "startled", "angry", "deflated", "docile", "disdainful", "neutral"].map((n) => [n, f])) } });
  const c = document.createElement("canvas"); stall.append(c);
  g = { visi, c, schaut: null, still: false, ruhtAb: 0, stand: "", zuletzt: performance.now() };
  try { c.getContext("webgl", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true }); g.m = mount(c, visi, {}); g.takt = [...schlange.keys()].at(-1); } catch (e) { console.warn("Gesicht ohne WebGL:", e.message); }
  G.set(id, g); return g;
}
function raeume() { // wer eine Weile nirgends zu sehen ist, gibt seine Grafikfläche frei (Browser erlauben etwa 16)
  const da = new Set([...ansichten].map((a) => a.id));
  for (const [id, g] of G) { if (da.has(id)) g.zuletzt = performance.now(); else if (performance.now() - g.zuletzt > 4000) { const gl = g.c.getContext("webgl"); g.m?.destroy(); gl?.getExtension("WEBGL_lose_context")?.loseContext(); g.c.remove(); G.delete(id); } }
}
/** Ein Gesicht einen Schritt weiterrechnen und seine Ansichten auffrischen */
function schritt(id, g, l, t) {
  const r = g.schaut === "maus" || g.nahe ? l[0].c.getBoundingClientRect() : null, soll = r ? { x: Math.max(-1, Math.min(1, (maus.x - r.left - r.width / 2) / 500)), y: Math.max(-0.7, Math.min(0.7, (r.top + r.height / 2 - maus.y) / 420)) } : { x: 0, y: 0 };
  g.b = g.b ? { x: g.b.x + (soll.x - g.b.x) * 0.25, y: g.b.y + (soll.y - g.b.y) * 0.25 } : soll;
  g.m.update({ target: g.b, still: ruhig.matches || (g.still && !g.nahe && t > g.ruhtAb) });
  const f = schlange.get(g.takt); schlange.delete(g.takt); f(t); g.takt = [...schlange.keys()].at(-1); g.dran = t; g.gemalt = g.stand;
  for (const { c, k, nah } of l) { const w = g.c.width * (nah ? 0.5 : 0.76); k.clearRect(0, 0, c.width, c.width); k.drawImage(g.c, (g.c.width - w) / 2, g.c.height * (nah ? 0.13 : 0.07), w, w, 0, 0, c.width, c.width); }
}
// Zeichnen und Kopieren kosten je Gesicht spürbar Zeit: höchstens eines je Bild. Sind höchstens zwei in Bewegung, laufen sie mit 60 Bildern je Sekunde, sonst mit 30.
// Wer ruht, steht still, schläft aber weich ein und schaut auf, wenn die Maus über seine Karte kommt.
let letztes = 0, wache = 0, unter = null;
// Der Browser meldet, was im Bild ist. In jedem Bild selbst nachzufragen kostete ein Drittel der Rechenzeit.
const seher = new IntersectionObserver((l) => l.forEach((e) => { const a = [...ansichten].find((x) => x.c === e.target); if (a) a.sicht = e.isIntersecting; }));
function male(t) {
  requestAnimationFrame(male); if (t - letztes < 11) return; letztes = t;
  let wer = null, alt = wache > 2 ? 32 : 15, n = 0;
  for (const [id, g] of G) {
    if (!g.m) continue;
    const l = [...ansichten].filter((a) => a.id === id && (a.wach ? a.wach() : a.sicht)), neu = l.some((a) => !a.da), nahe = !!unter && l.some((a) => unter.contains(a.c)); if (nahe !== !!g.nahe) { g.nahe = nahe; g.ruhtAb = Math.max(g.ruhtAb, t + (nahe ? 0 : 900)); if (nahe && g.still) g.visi.accent("soft-nod"); }
    const still = ruhig.matches || (g.still && !nahe && t > g.ruhtAb); if (!l.length) continue; if (!still) n++;
    const wartet = neu || (still && g.gemalt !== g.stand) ? 1e6 : still ? 0 : t - (g.dran ?? 0); if (wartet > alt) { alt = wartet; wer = [id, g, l]; }
  }
  wache = n; if (wer) { schritt(...wer, t); for (const a of wer[2]) a.da = true; }
}
setInterval(() => { for (const a of ansichten) if (a.wach) continue; else if (!a.c.isConnected && (a.weg = (a.weg ?? 0) + 1) > 2) { ansichten.delete(a); seher.unobserve(a.c); } else if (a.c.isConnected) a.weg = 0; raeume(); }, 1000);
addEventListener("pointermove", (e) => { maus.x = e.clientX; maus.y = e.clientY; unter = e.pointerType === "mouse" ? e.target.closest?.(".mensch, .helfer .pille, .feld") ?? null : null; }, { passive: true });
requestAnimationFrame(male);

/** Gesicht als Bildquelle für die 3D-Welt; wach() sagt, ob es gerade gebraucht wird */
export function gesichtsbild(id, px, wach) { hole(id); const c = el("canvas", { width: px, height: px }), a = { id, c, k: c.getContext("2d"), nah: false, wach }; ansichten.add(a); return { c, weg: () => ansichten.delete(a) }; }
/** Ansicht eines Gesichts; nah = nur der Kopf, für kleine Stellen */
export function gesicht(id, groesse, { nah = groesse < 64, name = "" } = {}) {
  hole(id); const c = el("canvas.gesicht", { width: Math.round(groesse * Math.min(2, devicePixelRatio)), height: Math.round(groesse * Math.min(2, devicePixelRatio)), role: name ? "img" : null, "aria-label": name || null, "aria-hidden": name ? null : "true" });
  c.style.width = c.style.height = groesse + "px"; c.dataset.wer = id; ansichten.add({ id, c, k: c.getContext("2d"), nah }); seher.observe(c); return c;
}

// ---- Was jemand tut → Wort, Gefühl, Haltung. Die Kugel heißt: rechnet, bitte warten.
export const TUT = { bild: ["schaut sich etwas an", "curious", "listen", "eye"], quelle: ["liest", "calm", "listen", "document"], schreiben: ["schreibt", "warm", "speak", "edit"], befehl: ["probiert aus", "calm", "think", "bolt"], netz: ["sucht im Netz", "curious", "think", "search"], blender: ["baut in Blender", "warm", "work", "layout"], unreal: ["arbeitet in Unreal", "warm", "work", "play"], godot: ["arbeitet in Godot", "warm", "work", "play"], higgsfield: ["erzeugt Bilder", "delighted", "work", "spark"], agent: ["verteilt Arbeit", "warm", "speak", "user"] };
export function lage(s) {
  const e = s.ereignisse[0], t = TUT[e?.art] ?? TUT.befehl;
  if (S.team.get(s.id)?.fragen.length) return { art: "wartet", wort: "braucht dein Ja", gefuehl: "curious", haltung: "listen", symbol: "forum", schaut: "maus" };
  if (s.id === "desktop" && !S.team.get(s.id)?.da) return { art: "ruht", wort: "nicht verbunden", gefuehl: "docile", haltung: "idle", symbol: "external" };
  if (s.dran && !s.eltern && Date.now() - s.zuletzt < 12 * 3600e3) return { art: "wartet", wort: "wartet auf dich", gefuehl: "warm", haltung: "listen", symbol: "forum", schaut: "maus" };
  if (!s.arbeitet) return { art: "ruht", wort: "ruht", gefuehl: "docile", haltung: "idle", symbol: "timer" };
  if (e?.stand === "fehler") return { art: "arbeitet", wort: "hat ein Problem", gefuehl: "unsure", haltung: "think", symbol: "warn", fehler: true };
  if (e?.stand === "läuft") return { art: "arbeitet", wort: t[0], gefuehl: t[1], haltung: t[2], symbol: t[3] };
  return { art: "arbeitet", wort: "denkt nach", gefuehl: "calm", haltung: "think", symbol: "spark" };
}
export function stimmung(id, l) {
  const g = hole(id), neu = `${l.gefuehl}/${l.haltung}`; g.schaut = l.schaut ?? null; g.still = l.art === "ruht"; if (g.still && g.stand && g.stand !== neu) g.ruhtAb = performance.now() + 1800;
  if (g.stand === neu) return;
  const vorher = g.stand; g.stand = neu;
  g.visi[l.haltung](); g.visi.feel(l.gefuehl, { over: 0.6 });
  if (l.fehler) { g.visi.feel("startled", { over: 0.25, hold: 0.9 }); setTimeout(() => g.stand === neu && g.visi.feel(l.gefuehl), 1100); }
  else if (l.art === "wartet" && vorher) { g.visi.feel("delighted", { over: 0.4 }); setTimeout(() => { if (g.stand === neu) { g.visi.feel(l.gefuehl); g.visi.accent("soft-nod"); } }, 2600); }
}
