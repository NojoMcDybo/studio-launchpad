// Jedes Bild im Studio lässt sich groß ansehen: klicken öffnet, Rad oder Klick zoomt, ziehen verschiebt, Pfeile blättern.
import { el, symbol } from "./app.js";
const WAHL = ".schirm, .tut li img, .rolle .bild, .galerie img, .blase img"; let d, bild, l = [], i = 0, k = 1, x = 0, y = 0, zug = null, zurueck = null;
const male = () => { bild.style.transform = `translate(${x}px, ${y}px) scale(${k})`; d.classList.toggle("nah", k > 1.01); };
const zoome = (n, cx = innerWidth / 2, cy = innerHeight / 2) => { n = Math.min(8, Math.max(1, n)); const dx = cx - innerWidth / 2, dy = cy - innerHeight / 2; x = dx - (dx - x) * (n / k); y = dy - (dy - y) * (n / k); k = n; if (k === 1) x = y = 0; male(); };
function zeige(n) { i = (n + l.length) % l.length; k = 1; x = y = 0; bild.src = l[i].src; bild.alt = l[i].alt || "Bild"; d.querySelector("output").textContent = l.length > 1 ? `${i + 1} von ${l.length}` : ""; for (const b of d.querySelectorAll(".blaettern")) b.hidden = l.length < 2; male(); }
function baue() {
  bild = el("img", { draggable: false }); const knopf = (s, n, f, a = "") => el(`button.rund${a}`, { type: "button", "aria-label": n, title: n, onclick: f }, symbol(s));
  d = el("dialog", { id: "lupe", "aria-label": "Bild groß" }, bild, el("div.griffe", {}, knopf("back", "Voriges Bild", () => zeige(i - 1), ".blaettern"), el("output"), knopf("next", "Nächstes Bild", () => zeige(i + 1), ".blaettern"), knopf("search", "Näher ran oder ganz zeigen", () => zoome(k > 1 ? 1 : 2.5))), knopf("close", "Schließen", () => d.close(), ".zu")); document.body.append(d);
  d.addEventListener("wheel", (e) => { e.preventDefault(); zoome(k * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY); }, { passive: false });
  d.addEventListener("keydown", (e) => { const f = { ArrowLeft: () => zeige(i - 1), ArrowRight: () => zeige(i + 1), "+": () => zoome(k * 1.4), "-": () => zoome(k / 1.4) }[e.key]; if (f) { e.preventDefault(); f(); } });
  d.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) { zug = { x: e.clientX, y: e.clientY, weit: 0, bild: e.target === bild }; d.setPointerCapture(e.pointerId); } });
  d.addEventListener("pointermove", (e) => { if (!zug) return; const dx = e.clientX - zug.x, dy = e.clientY - zug.y; zug.weit += Math.hypot(dx, dy); zug.x = e.clientX; zug.y = e.clientY; if (k > 1) { x += dx; y += dy; male(); } });
  d.addEventListener("pointerup", (e) => { if (zug && zug.weit < 6) { if (zug.bild) zoome(k > 1 ? 1 : 2.5, e.clientX, e.clientY); else d.close(); } zug = null; }); d.addEventListener("pointercancel", () => (zug = null));
  d.addEventListener("close", () => { bild.removeAttribute("src"); if (zurueck?.isConnected) zurueck.focus({ preventScroll: true }); });
}
/** l: [{ src, alt }], n = womit es anfängt */
export function gross(liste, n = 0) { if (!d) baue(); zurueck = document.activeElement; l = liste; zeige(n); if (!d.open) d.showModal(); }
/** src der kleinen Fassung → Original */
const voll = (b) => ({ src: b.dataset.voll ?? b.src, alt: b.alt });
export function lupe() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(WAHL); if (!b || b.localName !== "img" || b.closest("#lupe, .ganz")) return;
    const ort = b.closest(".karte, .rolle, .verlauf") ?? document, alle = [...ort.querySelectorAll(WAHL + ", .streifen img")].filter((x) => x.localName === "img").map(voll), einzeln = alle.filter((x, j) => alle.findIndex((v) => v.src === x.src) === j);
    e.preventDefault(); e.stopPropagation(); gross(einzeln, Math.max(0, einzeln.findIndex((v) => v.src === voll(b).src)));
  }, true);
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.localName === "img" && e.target.matches(WAHL)) { e.preventDefault(); e.target.click(); } });
}
