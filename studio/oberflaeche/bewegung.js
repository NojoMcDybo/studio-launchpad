// Bewegung an einer Stelle. Federn aus dem Nojo-Profil (SPRING, SOFT, POP), ausgerechnet in stil.css.
// Regeln: Es bewegen sich nur Ort, Größe und Deckkraft. Kommen dauert länger als Gehen, nichts länger als eine halbe Sekunde.
// Bei „Bewegung reduzieren“ bleibt nur weiches Ein- und Ausblenden.
export const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const feder = (n) => { const s = getComputedStyle(document.documentElement); return { easing: s.getPropertyValue(`--${n}`).trim() || "ease-out", duration: parseFloat(s.getPropertyValue(`--${n}-t`)) * 1000 || 300 }; };

/** kommt dazu; i = wievieltes, damit mehrere nacheinander erscheinen */
export const rein = (e, i = 0) => e.animate([{ opacity: 0, transform: ruhig.matches ? "none" : "translateY(16px) scale(0.98)" }, { opacity: 1, transform: "none" }], { ...feder("soft"), delay: Math.min(i, 10) * 30, fill: "backwards" });
/** kurze Rückmeldung: hier hat sich gerade etwas geändert */
export const tupf = (e) => { if (!ruhig.matches) e.animate([{ transform: "scale(0.7)" }, { transform: "none" }], feder("pop")); };
/** Balken läuft vom alten zum neuen Stand (0 bis 1) */
export const fuell = (e, von, bis) => { e.style.transform = `translateX(${(bis - 1) * 100}%)`; if (von !== bis && !ruhig.matches) e.animate([{ transform: `translateX(${(von - 1) * 100}%)` }, { transform: e.style.transform }], feder("soft")); };

/** Platz im Raster, ohne laufende Bewegung und ohne Rollen */
const ort = (e, w) => { let x = 0, y = 0; for (let n = e; n && n !== w; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y, b: e.offsetWidth, h: e.offsetHeight }; };
const karten = (w) => w.querySelectorAll("[data-k]:not([data-geht])");
/** Führt tun() aus und bewegt alles mit data-k in w vom alten an den neuen Platz; Neues kommt dazu, Entferntes geht. w muss positioniert sein. */
export function bewege(w, tun) {
  if (document.hidden) return tun();
  const vorher = new Map([...karten(w)].map((e) => [e.dataset.k, [e, ort(e, w)]])); tun();
  const da = new Set(); let i = 0;
  for (const e of karten(w)) {
    const a = vorher.get(e.dataset.k)?.[1], n = ort(e, w); da.add(e.dataset.k); if (!n.b) continue;
    if (!a?.b) rein(e, i++); else if (!ruhig.matches && (Math.abs(a.x - n.x) > 1 || Math.abs(a.y - n.y) > 1)) e.animate([{ transform: `translate(${a.x - n.x}px, ${a.y - n.y}px)` }, { transform: "none" }], feder("spring"));
  }
  const fort = [...vorher].filter(([k, [e, o]]) => !da.has(k) && o.b && !e.isConnected); if (fort.length > 8) return; // beim Suchen verschwindet vieles auf einmal
  for (const [, [e, o]] of fort) {
    e.dataset.geht = ""; e.inert = true; Object.assign(e.style, { position: "absolute", left: o.x + "px", top: o.y + "px", width: o.b + "px", height: o.h + "px", margin: 0 }); w.append(e);
    e.animate([{ opacity: 1 }, { opacity: 0, transform: ruhig.matches ? "none" : "scale(0.96)" }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}).then(() => e.remove());
  }
}
/** Eine Figur fliegt von ihrer Karte an den großen Platz auf der nächsten Seite. bote = Kopie der Figur, von = Rechteck vorher */
export function flug(bote, von, ziel) {
  const z = ziel.getBoundingClientRect(); if (ruhig.matches || !von?.width || !z.width) return;
  Object.assign(bote.style, { position: "fixed", left: z.left + "px", top: z.top + "px", zIndex: 9, pointerEvents: "none" }); document.body.append(bote); ziel.style.opacity = 0;
  bote.animate([{ transform: `translate(${von.left + von.width / 2 - z.left - z.width / 2}px, ${von.top + von.height / 2 - z.top - z.height / 2}px) scale(${von.width / z.width})` }, { transform: "none" }], feder("soft")).finished.catch(() => {}).then(() => { bote.remove(); ziel.style.opacity = ""; });
}
/** Markierung, die zum gewählten Knopf gleitet. wo muss positioniert sein, knopf darf fehlen */
export function markiere(wo, knopf) {
  let m = wo.querySelector(":scope > .marker"); const neu = !m; if (neu) { m = document.createElement("i"); m.className = "marker"; wo.prepend(m); }
  const o = knopf?.offsetWidth ? ort(knopf, wo) : null; m.style.opacity = o ? 1 : 0; if (!o) return;
  if (neu || m.dataset.da !== "1") { m.style.transition = "none"; requestAnimationFrame(() => (m.style.transition = "")); } m.dataset.da = "1";
  Object.assign(m.style, { transform: `translate(${o.x}px, ${o.y}px)`, width: o.b + "px", height: o.h + "px", borderRadius: getComputedStyle(knopf).borderRadius });
}
