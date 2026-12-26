// Wissensnetz als SVG in Ringen: Abstand zur Mitte = Verbindlichkeit.
import { S, aktiv, frisch, gehe, passt } from "./app.js";
import { ruhig } from "./bewegung.js";
import { farbe } from "./gesicht.js";

const NS = "http://www.w3.org/2000/svg";
const s = (tag, w = {}, ...k) => { const e = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(w)) e.setAttribute(a, v); e.append(...k); return e; };
const RING = { ziel: 0, grundlage: 1, richtung: 2, ausarbeiten: 3, idee: 4, offen: 5, verworfen: 6 };

export class Netz {
  constructor(platz) {
    Object.assign(this, { platz, p: new Map(), k: 1, x: 0, y: 0, stand: "" });
    this.svg = s("svg", { class: "netz", role: "group", "aria-label": "Einträge in Ringen um das Ziel, innen am verbindlichsten" });
    this.ringe = s("g", { class: "ringe" }); this.kanten = s("g", { class: "kanten" }); this.knoten = s("g", { class: "knoten" }); this.wer = s("g", { class: "wer" });
    this.svg.append(this.ringe, this.kanten, this.wer, this.knoten); platz.append(this.svg);
    this.svg.addEventListener("wheel", (e) => { e.preventDefault(); const r = this.svg.getBoundingClientRect(), f = Math.exp(-e.deltaY * 0.0012), k = Math.min(5, Math.max(0.5, this.k * f)), mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2; this.x = mx - (mx - this.x) * (k / this.k); this.y = my - (my - this.y) * (k / this.k); this.k = k; this.male(); }, { passive: false });
    this.svg.addEventListener("pointerdown", (e) => { this.zug = [e.clientX - this.x, e.clientY - this.y, e.clientX, e.clientY]; this.gezogen = false; });
    this.bewege = (e) => { if (!this.zug) return; if (Math.hypot(e.clientX - this.zug[2], e.clientY - this.zug[3]) > 5) this.gezogen = true; if (this.gezogen) { this.x = e.clientX - this.zug[0]; this.y = e.clientY - this.zug[1]; this.male(); } };
    this.los = () => (this.zug = null);
    addEventListener("pointermove", this.bewege); addEventListener("pointerup", this.los);
    this.groesse = new ResizeObserver(() => { this.stand = ""; this.setze(this.wahl); }); this.groesse.observe(platz);
  }
  weg() { cancelAnimationFrame(this.lauf); this.groesse.disconnect(); removeEventListener("pointermove", this.bewege); removeEventListener("pointerup", this.los); }

  setze(wahl) {
    this.wahl = wahl; this.b = this.platz.clientWidth; this.h = this.platz.clientHeight;
    if (!this.b || !this.h) return;
    this.svg.setAttribute("viewBox", `${-this.b / 2} ${-this.h / 2} ${this.b} ${this.h}`);
    const e = [...S.eintraege.values()], stand = JSON.stringify([this.b, this.h, e.map((x) => [x.name, x.bewertung, x.bestaetigt, x.bild, x.links])]);
    if (stand !== this.stand) { const alt = new Map(this.p), maß = [this.b, this.h].join(); this.stand = stand; this.baue(e); if (!ruhig.matches && (!alt.size || maß === this.maß)) this.gleite(alt); this.maß = maß; }
    this.aktiv = aktiv(); const neu = frisch(), nah = new Set([wahl]);
    if (wahl) for (const [a, b] of this.paare) { if (a === wahl) nah.add(b); if (b === wahl) nah.add(a); }
    for (const x of e) {
      const g = this.g.get(x.name).g;
      g.classList.toggle("blass", !passt(x) || (S.eintraege.has(wahl) && !nah.has(x.name)));
      g.classList.toggle("aktiv", this.aktiv.has(x.name)); g.classList.toggle("frisch", neu.has(x.name)); g.classList.toggle("wahl", x.name === wahl);
    }
    for (const k of this.kanten.children) k.classList.toggle("an", k.dataset.a === wahl || k.dataset.b === wahl);
    this.male();
  }

  baue(e) {
    this.paare = e.flatMap((x) => x.links.filter((l) => S.eintraege.has(l.zu)).map((l) => [x.name, l.zu, l.typ]));
    this.kanten.replaceChildren(...this.paare.map(([a, b, t]) => { const k = s("path", { class: t, fill: "none" }); k.dataset.a = a; k.dataset.b = b; return k; }));
    this.g = new Map(); const m = (this.m = Math.min(1, Math.max(0.4, Math.min(this.b / 1500, this.h / 800)))); // Bilder wachsen mit der Fläche
    this.knoten.replaceChildren(...e.map((x) => {
      const rang = S.stufen[x.bewertung].rang, b = m * (x.name === "Zielbild" ? 200 : rang === 5 ? 108 : x.bild && !x.bild.endsWith(".mp4") && rang >= 2 ? 56 : 0), h = Math.round(b * 0.5625);
      const g = s("g", { class: "n", tabindex: 0, role: "button", "aria-label": `${x.name}, ${S.stufen[x.bewertung].name}${x.bestaetigt || x.bewertung === "offen" ? "" : ", Vorschlag"}`, "data-b": x.bewertung, "data-art": x.art });
      const r = b ? 0 : 4 + Math.max(0, rang);
      if (b) g.append(s("image", { href: "/klein?p=" + encodeURIComponent(x.bild), x: -b / 2, y: -h / 2, width: b, height: h, preserveAspectRatio: "xMidYMin slice" }), s("rect", { class: "rahmen", x: -b / 2, y: -h / 2, width: b, height: h }));
      else g.append(s("circle", { r: 14, class: "griff" }), rang < 0 ? s("path", { class: "kreuz", d: "M-4 -4L4 4M4 -4L-4 4" }) : s("circle", { class: x.bestaetigt ? "punkt" : "punkt hohl", r }));
      const t = s("text", { y: (b ? h / 2 : r) + 14, "text-anchor": "middle" }); t.textContent = x.name.length > 30 ? x.name.slice(0, 28) + "…" : x.name; g.append(t);
      const auf = () => { if (!this.gezogen) gehe(this.wahl === x.name ? "" : x.name); };
      g.addEventListener("click", auf); g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this.gezogen = false; auf(); } });
      this.g.set(x.name, { g, t, bb: b || r * 2, hh: h || r * 2, rang, breite: Math.min(30, x.name.length) * 6.4 });
      return g;
    }));
    this.legeRinge(e);
  }

  /** Einträge gleiten an ihren neuen Platz; beim ersten Mal kommen sie aus der Mitte */
  gleite(alt) {
    const ziel = new Map(this.p), von = new Map([...ziel].map(([n, z]) => [n, alt.get(n) ?? { x: z.x * 0.55, y: z.y * 0.55 }])), t0 = performance.now(); cancelAnimationFrame(this.lauf);
    const bild = (t) => { const f = Math.min(1, Math.max(0, t - t0) / 480), k = 1 - (1 - f) ** 4; for (const [n, z] of ziel) { const v = von.get(n); this.p.set(n, { x: v.x + (z.x - v.x) * k, y: v.y + (z.y - v.y) * k }); } this.male(); if (f < 1) this.lauf = requestAnimationFrame(bild); };
    bild(t0); this.lauf = requestAnimationFrame(bild);
  }

  legeRinge(e) {
    // jeder Eintrag steht in der Richtung der Nabe, zu der er am nächsten gehört
    const nach = new Map(e.map((x) => [x.name, []])); for (const [a, b] of this.paare) { nach.get(a).push(b); nach.get(b).push(a); }
    const nabe = new Map(S.projekt.naben.map((n, i) => [n, i])); let rand = [...nabe.keys()].filter((n) => nach.has(n));
    while (rand.length) { const n = []; for (const a of rand) for (const b of nach.get(a)) if (!nabe.has(b) && b !== "Zielbild") { nabe.set(b, nabe.get(a)); n.push(b); } rand = n; }
    const m = this.m, rx = this.b / 2 - 46, ry = this.h / 2 - 34, maß = (i) => 0.42 + (0.58 * (i - 1)) / 5;
    this.maße = [1, 2, 3, 4, 5, 6].map((i) => [Math.max(20, rx * maß(i)), Math.max(20, ry * maß(i))]);
    this.ringe.replaceChildren(...Object.entries(RING).filter(([, i]) => i).map(([k, i]) => { const g = s("g", { "data-b": k }); const t = s("text", { "text-anchor": "middle" }); t.textContent = S.stufen[k].name; g.append(s("ellipse"), t); g.dataset.i = i; return g; }));
    const ziele = e.filter((x) => x.bewertung === "ziel" && x.name !== "Zielbild");
    this.p.set("Zielbild", { x: 0, y: ziele.length ? -30 * m : 0 }); ziele.forEach((x, i) => this.p.set(x.name, { x: (i - (ziele.length - 1) / 2) * 122 * m, y: 66 * m }));
    for (const [k, i] of Object.entries(RING)) if (i) {
      const l = e.filter((x) => x.bewertung === k && x.name !== "Zielbild").map((x) => ({ n: x.name, w: ((nabe.get(x.name) ?? 3.5) / 6) * 2 * Math.PI - 2.2 })).concat({ n: null, w: -Math.PI / 2 }).sort((a, b) => a.w - b.w); // ohne Name: Platz für die Beschriftung des Rings
      const luecke = Math.min((2 * Math.PI) / Math.max(1, l.length), 0.62 - i * 0.05);
      for (let r = 0; r < 200; r++) for (let j = 0; j < l.length && l.length > 1; j++) { const a = l[j], b = l[(j + 1) % l.length], d = b.w - a.w + (j === l.length - 1 ? 2 * Math.PI : 0); if (d < luecke) { const m = (luecke - d) / 2; if (a.n) a.w -= b.n ? m : 2 * m; if (b.n) b.w += a.n ? m : 2 * m; } }
      const [a, b] = this.maße[i - 1]; for (const x of l) if (x.n) this.p.set(x.n, { x: Math.cos(x.w) * a, y: Math.sin(x.w) * b });
    }
  }

  male() {
    if (!this.g) return;
    const ort = (n) => { const p = this.p.get(n); return [p.x * this.k + this.x, p.y * this.k + this.y]; };
    for (const g of this.ringe.children) { const [a, b] = this.maße[g.dataset.i - 1], [o, t] = g.children; for (const [k, v] of [["cx", this.x], ["cy", this.y], ["rx", a * this.k], ["ry", b * this.k]]) o.setAttribute(k, v); t.setAttribute("x", this.x); t.setAttribute("y", this.y - b * this.k + 4); }
    this.paare.forEach(([a, b], i) => {
      const [x1, y1] = ort(a), [x2, y2] = ort(b), k = this.kanten.children[i];
      k.setAttribute("d", `M${x1} ${y1}Q${(x1 + x2) / 2 + (this.x - (x1 + x2) / 2) * 0.35} ${(y1 + y2) / 2 + (this.y - (y1 + y2) / 2) * 0.35} ${x2} ${y2}`);
    });
    // Beschriftung: Wichtiges zuerst, was sich überdeckt, bleibt weg und erscheint beim Zoomen oder Darüberfahren
    const belegt = [], frei = (r) => !belegt.some((b) => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]);
    for (const [, b] of this.maße) belegt.push([this.x - 52, this.y - b * this.k - 9, this.x + 52, this.y - b * this.k + 9]);
    const folge = [...this.g].map(([n, v]) => [n, v, ...ort(n)]);
    for (const [, v, x, y] of folge) belegt.push([x - v.bb / 2, y - v.hh / 2, x + v.bb / 2, y + v.hh / 2]);
    const wert = ([n, v]) => (n === this.wahl ? 100 : 0) + (this.aktiv?.has(n) ? 50 : 0) + v.rang;
    folge.sort((a, b) => wert(b) - wert(a));
    for (const [n, v, x, y] of folge) {
      v.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const kasten = (o) => [x - v.breite / 2, o, x + v.breite / 2, o + 15], unten = kasten(y + v.hh / 2 + 3), oben = kasten(y - v.hh / 2 - 18), hoch = !frei(unten) && frei(oben), r = hoch ? oben : unten, ja = n === this.wahl || frei(r);
      v.t.setAttribute("y", hoch ? -v.hh / 2 - 6 : v.hh / 2 + 14);
      v.t.classList.toggle("weg", !ja); if (ja) belegt.push(r);
    }
    const linien = [];
    let nr = 0; for (const x of S.sitzungen) if (x.arbeitet) {
      const n = [...(this.aktiv ?? [])].filter(([, w]) => w.some((y) => y.id === x.id)).map(([a]) => a), px = -this.b / 2 + 24, py = -this.h / 2 + 30 + nr++ * 26;
      for (const a of n) { const [ax, ay] = ort(a); linien.push(s("line", { x1: px, y1: py, x2: ax, y2: ay, stroke: farbe(x.id) })); }
      const t = s("text", { x: px + 12, y: py + 4 }); t.textContent = x.titel; linien.push(s("circle", { cx: px, cy: py, r: 5, fill: farbe(x.id) }), t);
    }
    this.wer.replaceChildren(...linien);
  }
}
