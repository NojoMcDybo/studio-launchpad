// Bewegungsmuster des Profils „nojo“, Teil 2. Braucht muster.css, keine Bibliothek.
// „Bewegung reduzieren“ führt überall sofort zum Ergebnis.

const KURVE = "cubic-bezier(.22, 1, .36, 1)", FEDER = "cubic-bezier(.22, 1.12, .36, 1)";
export const ruhig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Das Angeklickte wächst zur neuen Ansicht. aendern() baut um und gibt das Element zurück, zu dem es wird. Rückwärts genauso. */
export async function wachsen(quelle, aendern) {
  if (!document.startViewTransition || ruhig()) { aendern(); return; }
  quelle.style.viewTransitionName = "n-wachsen";
  let ziel;
  const lauf = document.startViewTransition(() => {
    quelle.style.viewTransitionName = "";
    ziel = aendern();
    if (ziel) ziel.style.viewTransitionName = "n-wachsen";
  });
  try { await lauf.finished; } finally { if (ziel) ziel.style.viewTransitionName = ""; }
}

const kreise = (r, { x, y }) => {
  const [a, b] = [x - r.left, y - r.top], weit = Math.hypot(Math.max(a, r.width - a), Math.max(b, r.height - b));
  return [`circle(0px at ${a}px ${b}px)`, `circle(${weit}px at ${a}px ${b}px)`];
};

/** Ein Feld geht dort auf, wo geklickt wurde, und schließt sich dorthin wieder. punkt: { x, y } im Fenster */
export async function aufgehen(el, punkt, auf = true) {
  if (auf) el.hidden = false;
  if (!ruhig()) {
    const [zu, offen] = kreise(el.getBoundingClientRect(), punkt);
    await el.animate({ clipPath: auf ? [zu, offen] : [offen, zu] }, auf ? { duration: 460, easing: KURVE } : { duration: 220, easing: "cubic-bezier(.4, 0, 1, 1)", fill: "forwards" }).finished;
  }
  if (!auf) { el.hidden = true; el.getAnimations().forEach((a) => a.cancel()); }
}

/** Die ganze Seite wechselt als wachsender Kreis, z. B. zwischen hell und dunkel */
export async function kreiswechsel(punkt, aendern) {
  if (!document.startViewTransition || ruhig()) { aendern(); return; }
  const html = document.documentElement;
  html.classList.add("n-kreis");
  const lauf = document.startViewTransition(aendern);
  try {
    await lauf.ready;
    html.animate({ clipPath: kreise({ left: 0, top: 0, width: innerWidth, height: innerHeight }, punkt) }, { duration: 600, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" });
    await lauf.finished;
  } finally { html.classList.remove("n-kreis"); }
}

const lage = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, dreh: parseFloat(getComputedStyle(el).rotate) || 0 }; };

/** Kinder gleiten einzeln an ihren neuen Platz: sortieren, filtern, Stapel auffächern. aendern() baut sofort um */
export function umordnen(behaelter, aendern, { dauer = 620, versatz = 24 } = {}) {
  const vorher = new Map([...behaelter.children].map((k) => [k, lage(k)]));
  aendern();
  if (ruhig()) return;
  [...behaelter.children].forEach((k, i) => {
    const alt = vorher.get(k), neu = lage(k), zeit = { duration: dauer, delay: i * versatz, easing: FEDER, fill: "backwards" };
    if (!alt) { k.animate({ opacity: [0, 1], scale: [0.9, 1] }, zeit); return; }
    k.animate({ translate: [`${alt.x - neu.x}px ${alt.y - neu.y}px`, "0px 0px"], rotate: [`${alt.dreh - neu.dreh}deg`, "0deg"] }, { ...zeit, composite: "add" });
  });
}

/** Kurzes Aufleuchten: hier ist es gelandet, das hat sich geändert */
export const landen = (el) => { if (!ruhig()) el.animate({ boxShadow: ["0 0 0 2px var(--n-accent), 0 0 36px var(--n-accent)", "0 0 0 2px transparent, 0 0 36px transparent"] }, { duration: 1100, easing: KURVE }); };

/** Ziehen und ablegen. ablegen(ereignis) ordnet die Kinder neu; alles gleitet an seinen Platz.
 *  Immer auch einen Weg ohne Ziehen anbieten (Tasten oder Menü). */
export function ziehen(el, ablegen) {
  el.style.touchAction = "none";
  el.addEventListener("pointerdown", (start) => {
    if (start.button) return;
    el.setPointerCapture(start.pointerId);
    el.classList.add("n-gezogen");
    const mit = (e) => { el.style.translate = `${e.clientX - start.clientX}px ${e.clientY - start.clientY}px`; };
    const ende = (e) => {
      for (const n of ["pointermove", "pointerup", "pointercancel"]) el.removeEventListener(n, n === "pointermove" ? mit : ende);
      el.classList.remove("n-gezogen");
      umordnen(el.parentElement, () => { el.style.translate = ""; if (e.type === "pointerup") ablegen(e); }, { versatz: 0, dauer: 480 });
    };
    el.addEventListener("pointermove", mit);
    el.addEventListener("pointerup", ende);
    el.addEventListener("pointercancel", ende);
  });
}
