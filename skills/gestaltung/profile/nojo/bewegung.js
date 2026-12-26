// Bewegung im Profil „nojo“: drei Federn, eine Kurve, zwei Helfer. Setzt Motion voraus (motion.dev, MIT):
//   mit Bauschritt:  npm install motion   →   import * as Motion from "motion"; const b = bewegung(Motion);
//   ohne:            Motion-Datei mit fester Version selbst ausliefern, dann bewegung(window.Motion)
// Für einen einzelnen Hover- oder Einblendeffekt reicht CSS mit --n-ease; dann diese Datei weglassen.

/** kurz und straff für Bedienelemente */
export const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 };
/** weich für große Flächen */
export const SOFT = { type: "spring", stiffness: 190, damping: 24, mass: 1 };
/** knackig für Rückmeldung auf Hover und Druck */
export const POP = { type: "spring", stiffness: 520, damping: 26, mass: 0.8 };
export const EASE = [0.22, 1, 0.36, 1];

export function bewegung({ animate, stagger, hover, press, MotionGlobalConfig }) {
  // „Bewegung reduzieren“: alles springt sofort ans Ende
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const abgleichen = () => { MotionGlobalConfig.skipAnimations = ruhig.matches; };
  abgleichen();
  ruhig.addEventListener("change", abgleichen);

  return {
    /** Karten und Symbole: heben sich beim Drüberfahren, geben beim Klicken nach */
    lift(els, { y = -3, scale = 1.012 } = {}) {
      hover(els, (el) => { animate(el, { y, scale }, POP); return () => animate(el, { y: 0, scale: 1 }, POP); });
      press(els, (el) => { animate(el, { scale: scale * 0.95 }, POP); return () => animate(el, { scale }, POP); });
    },
    /** Elemente nacheinander einfedern (einmal pro Ansicht, nicht bei jedem Scrollen) */
    reveal(els, { y = 16, gap = 0.045, start = 0.15 } = {}) {
      return animate(els, { opacity: [0, 1], y: [y, 0] }, { delay: stagger(gap, { startDelay: start }), type: "spring", stiffness: 300, damping: 28 });
    },
  };
}
