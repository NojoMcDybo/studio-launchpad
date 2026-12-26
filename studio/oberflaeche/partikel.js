// Kugel aus Partikeln: pulsiert ruhig, wird beim Zuhören, Denken und Sprechen lebendiger.
import { el } from "./app.js";
const FARBEN = ["#fff1d6", "#ffd08a", "#f59a55", "#e2633d"], ruhig = matchMedia("(prefers-reduced-motion: reduce)");
//             Puls, Tempo, Drehung, Streuung
const LAGEN = { bereit: [0.07, 1.7, 0.35, 0.03], hoert: [0.05, 3, 0.5, 0.05], denkt: [0.1, 2.2, 2.4, 0.16], spricht: [0.16, 6.5, 0.7, 0.09] };
export function partikel(groesse, lage) {
  const f = Math.min(2, devicePixelRatio), c = el("canvas.partikel", { width: groesse * f, height: groesse * f, "aria-hidden": "true" }), k = c.getContext("2d"), n = groesse < 120 ? 170 : 2600, W = groesse * f;
  let sicht = false; new IntersectionObserver((l) => { sicht = l.at(-1).isIntersecting; if (sicht && ruhig.matches) requestAnimationFrame(male); }).observe(c); // selbst in jedem Bild nachzufragen ist teuer
  c.style.width = c.style.height = groesse + "px";
  const p = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r, Math.random() * 6.28, FARBEN[i % 4]]; }), ist = [...LAGEN.bereit];
  let t = 0, dreh = 0, zuletzt = 0;
  const male = (jetzt) => {
    if (!ruhig.matches) requestAnimationFrame(male);
    if (jetzt - zuletzt < 15 || !sicht) return;
    const dt = Math.min(0.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt; const soll = LAGEN[lage()] ?? LAGEN.bereit; soll.forEach((v, i) => (ist[i] += (v - ist[i]) * Math.min(1, dt * 4)));
    t += dt * ist[1]; dreh += dt * ist[2]; const s = Math.sin(dreh), d = Math.cos(dreh), puls = 0.72 + ist[0] * Math.sin(t) + ist[0] * 0.4 * Math.sin(t * 2.7);
    k.clearRect(0, 0, W, W); k.globalCompositeOperation = "lighter";
    for (const [x, y, z, ph, farbe] of p) { const r = puls * (1 + ist[3] * Math.sin(t * 1.3 + ph + y * 4)), a = x * d + z * s, b = z * d - x * s, nah = (b + 1.6) / 2.6, g = (groesse < 120 ? 1.5 : 2.1) * f * nah; k.globalAlpha = Math.min(1, 0.4 + 0.7 * nah * nah); k.fillStyle = farbe; k.fillRect(W / 2 + a * r * W * 0.46 - g / 2, W / 2 + y * r * W * 0.46 - g / 2, g, g); }
  };
  requestAnimationFrame(male); return c;
}
