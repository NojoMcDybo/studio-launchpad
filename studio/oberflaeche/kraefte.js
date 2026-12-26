// Rechnung hinter dem Wissensnetz, ohne Oberfläche, damit sie sich testen lässt
export const grenze = (v, a, b) => Math.min(b, Math.max(a, v));

/** Ein Rechenschritt für alle Punkte [{ x, y, vx, vy, r, fest }] und Federn [[a, b]]; kraft klingt von 1 gegen 0 ab */
export function schritt(p, federn, kraft) {
  // shortcut: jeder gegen jeden, reicht bis etwa 400 Einträge; darüber Quadtree (Barnes-Hut) nehmen
  for (let i = 0; i < p.length; i++) {
    const a = p[i]; a.vx -= a.x * 0.02 * kraft; a.vy -= a.y * 0.034 * kraft; // zur Mitte, etwas breiter als hoch
    for (let j = i + 1; j < p.length; j++) {
      const b = p[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 1) { dx = (j % 3) - 1 || 0.5; dy = (i % 3) - 1 || -0.5; d2 = 1; }
      const d = Math.sqrt(d2), eng = a.r + b.r + 20, f = (2600 * kraft) / Math.max(d2, 90) + (d < eng ? (eng - d) * 0.09 : 0);
      a.vx -= (dx / d) * f; a.vy -= (dy / d) * f; b.vx += (dx / d) * f; b.vy += (dy / d) * f;
    }
  }
  for (const [a, b, stark] of federn) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = ((d - 48 - a.r - b.r) / d) * stark * kraft;
    a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
  }
  for (const a of p) { if (a.fest) { a.vx = a.vy = 0; continue; } a.vx *= 0.62; a.vy *= 0.62; a.x += grenze(a.vx, -40, 40); a.y += grenze(a.vy, -40, 40); }
}
