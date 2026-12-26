// Wissensnetz als Graph wie in Obsidian: Verbundenes zieht sich an, alles andere stößt sich ab.
// Größe = wie viele Verbindungen, Farbe = Stufe. Punkte lassen sich ziehen, Namen kommen beim Näherzoomen.
import { S, aktiv, el, frisch, gehe, passt } from "./app.js";
import { ruhig } from "./bewegung.js";
import { farbe } from "./gesicht.js";
import { grenze, schritt } from "./kraefte.js";

const NS = "http://www.w3.org/2000/svg";
const s = (tag, w = {}, ...k) => { const e = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(w)) e.setAttribute(a, v); e.append(...k); return e; };
const merke = new Map(); // Plätze bleiben, wenn man die Seite wechselt

export class Netz {
  constructor(platz) {
    Object.assign(this, { platz, k: 1, x: 0, y: 0, kraft: 0, stand: "", frei: true, nah: "" });
    this.svg = s("svg", { class: "netz", role: "group", "aria-label": "Alle Einträge und ihre Verbindungen. Größere Punkte haben mehr Verbindungen." });
    this.kanten = s("g", { class: "kanten" }); this.knoten = s("g", { class: "knoten" }); this.wer = s("g", { class: "wer" });
    this.svg.append(this.kanten, this.wer, this.knoten);
    this.legende = el("div.legende", { "aria-hidden": "true" });
    platz.append(this.svg, this.legende, el("div.zoom.glas", { role: "group", "aria-label": "Ansicht" }, ...[["−", "Kleiner", () => this.zoome(1 / 1.35)], ["+", "Größer", () => this.zoome(1.35)], ["Alles", "Alles zeigen", () => { this.frei = true; this.passe(true); this.male(); }]].map(([t, n, f]) => el("button", { type: "button", "aria-label": n, title: n, onclick: f }, t))));
    this.svg.addEventListener("wheel", (e) => { e.preventDefault(); const r = this.svg.getBoundingClientRect(); this.zoome(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, { passive: false });
    this.svg.addEventListener("pointerdown", (e) => { const n = e.target.closest(".n")?.dataset.n; this.zug = { n: n && this.p.get(n), x: e.clientX, y: e.clientY, mx: e.clientX, my: e.clientY }; this.gezogen = false; });
    this.svg.addEventListener("pointerover", (e) => { if (!this.zug) this.zeige(e.target.closest(".n")?.dataset.n ?? ""); });
    this.svg.addEventListener("pointerleave", () => this.zug || this.zeige(""));
    this.svg.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) this.zeige(e.target.dataset.n ?? ""); }); this.svg.addEventListener("focusout", () => this.zeige(""));
    this.bewege = (e) => {
      const z = this.zug; if (!z) return; const dx = e.clientX - z.x, dy = e.clientY - z.y; z.x = e.clientX; z.y = e.clientY;
      if (!this.gezogen) { if (Math.hypot(e.clientX - z.mx, e.clientY - z.my) < 5) return; this.gezogen = true; this.frei = false; this.svg.classList.add("zieht"); }
      if (z.n) { z.n.fest = true; z.n.x += dx / this.k; z.n.y += dy / this.k; this.los(0.45); } else { this.x += dx; this.y += dy; this.male(); }
    };
    this.lass = () => { if (this.zug?.n) this.zug.n.fest = false; this.zug = null; this.svg.classList.remove("zieht"); };
    addEventListener("pointermove", this.bewege); addEventListener("pointerup", this.lass); addEventListener("pointercancel", this.lass);
    this.groesse = new ResizeObserver(() => { this.passe(true); this.setze(this.wahl); }); this.groesse.observe(platz);
  }
  weg() { cancelAnimationFrame(this.lauf); this.lauf = 0; this.kraft = 0; this.groesse.disconnect(); for (const [a, f] of [["pointermove", this.bewege], ["pointerup", this.lass], ["pointercancel", this.lass]]) removeEventListener(a, f); }

  zoome(f, mx = 0, my = 0) { const k = grenze(this.k * f, 0.25, 5); this.x = mx - (mx - this.x) * (k / this.k); this.y = my - (my - this.y) * (k / this.k); this.k = k; this.frei = false; this.male(); }
  /** Ausschnitt so, dass alles zu sehen ist, solange niemand selbst gezoomt hat */
  passe(sofort) {
    if (!this.frei || !this.p?.size || !this.b) return; let l = 1e9, r = -1e9, o = 1e9, u = -1e9; for (const a of this.p.values()) { l = Math.min(l, a.x - a.r); r = Math.max(r, a.x + a.r); o = Math.min(o, a.y - a.r); u = Math.max(u, a.y + a.r); }
    const k = grenze(Math.min((this.b - 90) / (r - l), (this.h - 90) / (u - o)), 0.25, 1.9), t = sofort ? 1 : 0.12; this.k += (k - this.k) * t; this.x += ((-(l + r) / 2) * this.k - this.x) * t; this.y += ((-(o + u) / 2) * this.k - this.y) * t;
  }

  setze(wahl) {
    this.wahl = wahl; this.b = this.platz.clientWidth; this.h = this.platz.clientHeight; if (!this.b || !this.h) return;
    this.svg.setAttribute("viewBox", `${-this.b / 2} ${-this.h / 2} ${this.b} ${this.h}`);
    const e = [...S.eintraege.values()], stand = JSON.stringify(e.map((x) => [x.name, x.bewertung, x.bestaetigt, x.links]));
    if (stand !== this.stand) { const erst = !this.stand; this.stand = stand; this.baue(e); if (ruhig.matches) { for (let i = 0; i < 320; i++) schritt(this.l, this.federn, 1 - i / 320); this.passe(true); } else { if (erst) for (let i = 0; i < 24; i++) schritt(this.l, this.federn, 1); this.passe(erst); this.los(erst ? 0.9 : 0.5); } }
    this.aktiv = aktiv(); const neu = frisch();
    for (const x of e) { const g = this.g.get(x.name).g; g.classList.toggle("fort", !passt(x)); g.classList.toggle("aktiv", this.aktiv.has(x.name)); g.classList.toggle("frisch", neu.has(x.name)); g.classList.toggle("wahl", x.name === wahl); }
    this.zeige(this.nah, true); this.male();
  }

  baue(e) {
    this.paare = e.flatMap((x) => x.links.filter((l) => S.eintraege.has(l.zu)).map((l) => [x.name, l.zu, l.typ]));
    this.nachbarn = new Map(e.map((x) => [x.name, new Set()])); for (const [a, b] of this.paare) { this.nachbarn.get(a).add(b); this.nachbarn.get(b).add(a); }
    const alt = this.p ?? merke, naben = new Set(S.projekt.naben); this.p = new Map();
    e.forEach((x, i) => {
      const n = this.nachbarn.get(x.name), grad = n.size, v = alt.get(x.name), bei = [...n].map((m) => alt.get(m)).find(Boolean), w = i * 2.4, r0 = 14 * Math.sqrt(i); // neu: neben einem Nachbarn, sonst als Spirale
      this.p.set(x.name, { x: v?.x ?? (bei?.x ?? 0) + Math.cos(w) * (bei ? 30 : r0), y: v?.y ?? (bei?.y ?? 0) + Math.sin(w) * (bei ? 30 : r0), vx: 0, vy: 0, r: 2.6 + Math.sqrt(grad) * 1.9 + (naben.has(x.name) ? 1.5 : 0) + (x.bewertung === "ziel" ? 1.5 : 0) });
      merke.set(x.name, this.p.get(x.name));
    });
    this.l = [...this.p.values()]; this.federn = this.paare.map(([a, b]) => [this.p.get(a), this.p.get(b), 0.5 / Math.sqrt(Math.min(this.nachbarn.get(a).size, this.nachbarn.get(b).size))]);
    this.kanten.replaceChildren(...this.paare.map(([, , t]) => s("line", { class: t })));
    this.g = new Map(); this.knoten.replaceChildren(...e.map((x) => {
      const g = s("g", { class: "n", tabindex: 0, role: "button", "aria-label": `${x.name}, ${S.stufen[x.bewertung].name}${x.bestaetigt || x.bewertung === "offen" ? "" : ", Vorschlag"}, ${this.nachbarn.get(x.name).size} Verbindungen`, "data-n": x.name, "data-b": x.bewertung }), r = this.p.get(x.name).r;
      const griff = s("circle", { class: "griff", r: r + 9 }), punkt = s("circle", { class: "punkt", r }), t = s("text", { "text-anchor": "middle" }); t.textContent = x.name.length > 34 ? x.name.slice(0, 32) + "…" : x.name; g.append(griff, punkt, t);
      const auf = () => { if (!this.gezogen) gehe(this.wahl === x.name ? "" : x.name); };
      g.addEventListener("click", auf); g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this.gezogen = false; auf(); } });
      this.g.set(x.name, { g, t, griff, punkt, breite: Math.min(34, x.name.length) * 7 }); return g;
    }));
    this.folge = [...this.g].sort(([a], [b]) => this.p.get(b).r - this.p.get(a).r);
    this.legende.replaceChildren(...Object.entries(S.stufen).filter(([k]) => e.some((x) => x.bewertung === k)).map(([k, v]) => el("span", { "data-b": k }, el("i.punkt"), v.name)));
  }

  /** Darüberfahren: der Punkt und seine Nachbarn leuchten, der Rest tritt zurück */
  zeige(n, immer) {
    if (n === this.nah && !immer) return; if (!this.g?.has(n)) n = ""; this.nah = n; const nb = this.nachbarn?.get(n); this.svg.classList.toggle("nah", !!n);
    for (const [m, v] of this.g ?? []) v.g.classList.toggle("dabei", !!n && (m === n || nb.has(m)));
    this.paare?.forEach(([a, b], i) => this.kanten.children[i].classList.toggle("an", !!n && (a === n || b === n))); this.male();
  }

  los(kraft) { this.kraft = Math.max(this.kraft, kraft); if (ruhig.matches && !this.zug) return; if (!this.lauf) this.lauf = requestAnimationFrame((t) => this.bild(t)); }
  bild() {
    this.lauf = 0; schritt(this.l, this.federn, this.kraft); this.kraft *= 0.985; this.passe(false); this.male();
    if (this.kraft > 0.02 && this.svg.isConnected) this.lauf = requestAnimationFrame((t) => this.bild(t)); else this.kraft = 0;
  }

  male() {
    if (!this.g) return; const { k } = this, ort = (n) => { const p = this.p.get(n); return [p.x * k + this.x, p.y * k + this.y]; }, mass = grenze(k ** 0.6, 0.55, 2.2);
    this.paare.forEach(([a, b], i) => { const [x1, y1] = ort(a), [x2, y2] = ort(b), l = this.kanten.children[i]; l.setAttribute("x1", x1.toFixed(1)); l.setAttribute("y1", y1.toFixed(1)); l.setAttribute("x2", x2.toFixed(1)); l.setAttribute("y2", y2.toFixed(1)); });
    // Namen: große Punkte zuerst, kleine erst beim Näherkommen; was sich überdeckt, bleibt weg
    const belegt = [], punkte = this.folge.map(([n]) => { const [x, y] = ort(n), r = this.p.get(n).r * mass; return [x - r, y - r, x + r, y + r, n]; }), frei = (c, l, n) => !l.some((b) => b[4] !== n && c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1]);
    for (const [n, v] of this.folge) {
      const [x, y] = ort(n), p = this.p.get(n), r = p.r * mass, wichtig = n === this.nah || n === this.wahl || this.aktiv?.has(n) || this.nachbarn.get(this.nah)?.has(n), u = y + r + 4, kasten = [x - v.breite / 2, u, x + v.breite / 2, u + 15];
      v.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); if (v.r !== r) { v.r = r; v.punkt.setAttribute("r", r.toFixed(1)); v.griff.setAttribute("r", (r + 8).toFixed(1)); v.t.setAttribute("y", (r + 16).toFixed(1)); }
      const ja = wichtig || (k * p.r > 3.4 && frei(kasten, belegt) && frei(kasten, punkte, n)); v.t.classList.toggle("weg", !ja); if (ja) belegt.push(kasten);
    }
    const linien = []; let nr = 0;
    for (const x of S.sitzungen) if (x.arbeitet) {
      const px = -this.b / 2 + 24, py = -this.h / 2 + 30 + nr++ * 26, t = s("text", { x: px + 12, y: py + 4 }); t.textContent = x.titel;
      for (const [a, w] of this.aktiv ?? []) if (w.some((y) => y.id === x.id)) { const [ax, ay] = ort(a); linien.push(s("line", { x1: px, y1: py, x2: ax, y2: ay, stroke: farbe(x.id) })); }
      linien.push(s("circle", { cx: px, cy: py, r: 5, fill: farbe(x.id) }), t);
    }
    this.wer.replaceChildren(...linien);
  }
}
