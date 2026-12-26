// Eine gezeichnete Skizze je Design-Idee aus skills/gestaltung/bibliothek.md. Fläche immer 260 × 130, t in Sekunden.
// f enthält die Farben des Profils: ink, dim, faint, line, accent, ok, warn, tief
const SKIZZEN = (() => {
  const { sin, cos, PI, abs, floor, hypot, max, min } = Math, zufall = (i) => { const x = sin(i * 127.1) * 43758.5; return x - floor(x); };
  const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, max(0, r), 0, 7); c.fill(); };
  const linie = (c, punkte, zu) => { c.beginPath(); punkte.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (zu) c.closePath(); };
  const flaeche = (c, farbe, punkte) => { c.fillStyle = farbe; linie(c, punkte, true); c.fill(); };
  const huegel = (c, farbe, y, h, p) => flaeche(c, farbe, [[0, 130], ...Array.from({ length: 27 }, (_, i) => [i * 10, y + sin(i * .33 + p) * h]), [260, 130]]);
  const wuerfel = (c, x, y, b, h, [o, l, r]) => { flaeche(c, l, [[x - b, y], [x, y + b / 2], [x, y + b / 2 - h], [x - b, y - h]]); flaeche(c, r, [[x + b, y], [x, y + b / 2], [x, y + b / 2 - h], [x + b, y - h]]); flaeche(c, o, [[x - b, y - h], [x, y + b / 2 - h], [x + b, y - h], [x, y - b / 2 - h]]); };
  const wesen = (c, x, y, r, farbe, ecken, blick = 0, lid = 1) => {
    c.fillStyle = farbe; linie(c, Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * PI, k = r * (1 + .09 * cos(a * ecken)); return [x + cos(a) * k, y + sin(a) * k]; }), true); c.fill();
    c.fillStyle = "#16181c"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * .24 + blick, y - r * .05, r * .09, r * .2 * lid, 0, 0, 7); c.fill(); }
  };
  return {
    "Fußzeile als Bild"(c, t, f) {
      c.fillStyle = f.faint; for (const [x, y, b] of [[20, 16, 70], [20, 27, 46], [120, 16, 34], [120, 27, 50], [196, 16, 40]]) c.fillRect(x, y, b, 4);
      c.fillStyle = f.warn; kreis(c, 196, 72 + sin(t * .5) * 5, 15);
      huegel(c, "#3f6f8f", 88, 9, t * .15); huegel(c, "#2f5b4d", 103, 7, 2 + t * .25); huegel(c, "#1f3d35", 117, 4, 4 + t * .4);
    },
    "Tageszeit als Kulisse"(c, t) {
      const p = (t * .12 + .16) % 1, tag = max(0, sin(p * 2 * PI)), rand = max(0, 1 - abs(sin(p * 2 * PI)) * 2.4), g = c.createLinearGradient(0, 0, 0, 110);
      g.addColorStop(0, `hsl(${215 + rand * 25} ${50 + tag * 15}% ${11 + tag * 48}%)`); g.addColorStop(1, `hsl(${205 - rand * 180} ${60}% ${20 + tag * 52 + rand * 28}%)`);
      c.fillStyle = g; c.fillRect(0, 0, 260, 130);
      if (tag < .2) { c.fillStyle = `rgba(255,255,255,${.8 - tag * 4})`; for (let i = 0; i < 26; i++) kreis(c, zufall(i) * 260, zufall(i + 40) * 72, .9); }
      c.fillStyle = tag ? "#ffe2a0" : "#dfe6f2"; const q = (p * 2) % 1; kreis(c, 20 + q * 220, 92 - sin(q * PI) * 68, 11);
      huegel(c, `hsl(160 28% ${10 + tag * 24}%)`, 102, 8, 1);
    },
    "Kleine Welt auf einer Platte"(c, t, f) {
      wuerfel(c, 130, 96, 74, 10, ["#6fae7d", "#7a5b41", "#634932"]);
      wuerfel(c, 108, 84, 17, 24, ["#e8d9b8", "#d9b98c", "#b98f63"]); flaeche(c, "#c0563f", [[91, 60], [108, 69], [125, 60], [108, 38]]);
      c.fillStyle = "#4c3a2c"; c.fillRect(157, 74, 4, 14); c.fillStyle = "#3f8a5c"; kreis(c, 159, 68 + sin(t * 2), 12);
      c.fillStyle = f.warn; const p = t * .7; kreis(c, 132 + cos(p) * 30, 97 + sin(p) * 13 - abs(sin(t * 6)) * 3, 3.4);
    },
    "Punktraster"(c, t, f) {
      c.fillStyle = f.ink;
      for (let y = 5; y < 130; y += 6) for (let x = 5 + (y % 12 > 5 ? 3 : 0); x < 260; x += 6) { const u = (x - 130) / 54, v = (y - 65) / 54, r = u * u + v * v; if (r < 1) kreis(c, x, y, 3.1 * max(.12, u * cos(t * .8) * .8 - v * .45 + Math.sqrt(1 - r) * sin(t * .8 + 1.2) * .6)); }
    },
    "Bild aus Buchstaben"(c, t, f) {
      c.font = "9px ui-monospace, Consolas, monospace"; c.fillStyle = f.ink;
      for (let y = 0; y < 13; y++) for (let x = 0; x < 42; x++) { const u = (x - 21) / 12, v = (y - 6.5) / 6, h = max(0, 1.1 - hypot(u - sin(t) * .5, v)) + max(0, .5 - hypot(u + .9, v - cos(t) * .5)); c.globalAlpha = min(1, .15 + h); c.fillText(" .:-=+*#%@"[min(9, floor(h * 9.5))], 5 + x * 6, 11 + y * 10); }
    },
    "Punktwolke"(c, t, f) {
      const s = .5 + .5 * cos(t * .8);
      for (let i = 0; i < 620; i++) { const a = zufall(i) * 2 * PI, r = Math.sqrt(zufall(i + 700)), x = cos(a) * r * 92, z = sin(a) * r, y = 88 + z * 20 - 58 * Math.exp(-((x - 16) ** 2) / 900 - z * z * 2) - 24 * Math.exp(-((x + 45) ** 2) / 420);
        c.globalAlpha = .45 + .5 * zufall(i + 90); c.fillStyle = y < 58 ? f.ink : f.accent; c.fillRect(130 + x + (zufall(i + 5) - .5) * 190 * s * s, y + (zufall(i + 9) - .5) * 110 * s * s, 1.5, 1.5); }
    },
    "Wasser unter dem Finger"(c, t) {
      c.fillStyle = "#2b8fb8"; c.fillRect(0, 0, 260, 130); c.strokeStyle = "rgba(255,255,255,.42)"; c.lineWidth = 1.2;
      const weg = (x, y) => { const d = hypot(x - 150, y - 60), a = sin(d * .19 - t * 5) * 5.5 * Math.exp(-d / 75); return [x + a * (x - 150) / (d + 8), y + a * (y - 60) / (d + 8)]; };
      for (let y = -8; y < 140; y += 13) { linie(c, Array.from({ length: 56 }, (_, i) => weg(i * 5 - 6, y))); c.stroke(); }
      for (let x = -8; x < 270; x += 13) { linie(c, Array.from({ length: 30 }, (_, i) => weg(x, i * 5 - 6))); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,.75)"; kreis(c, 150, 60, 4);
    },
    "Muster, das wächst"(c, t, f) {
      c.fillStyle = f.ink; const r = 46 + 26 * sin(t * .5);
      for (let y = 0; y < 130; y += 3) for (let x = 0; x < 260; x += 3) if (hypot(x - 130, (y - 65) * 1.2) < r * (1.3 + .25 * sin(Math.atan2(y - 65, x - 130) * 5)) && sin(x * .33 + 2.6 * sin(y * .1 + t * .2) + 1.8 * sin(x * .06 - y * .07)) + .5 * sin(y * .38 + 2 * sin(x * .09)) > .1) c.fillRect(x, y, 3, 3);
    },
    "Strömungslinien"(c, t, f) {
      c.strokeStyle = f.dim; c.lineWidth = .9;
      for (let i = 0; i < 46; i++) { let x = zufall(i) * 280 - 20, y = zufall(i + 60) * 130; const p = []; for (let k = 0; k < 34; k++) { p.push([x, y]); const a = sin(x * .021 + t * .3) * 1.3 + cos(y * .04 - t * .2) * .9; x += cos(a) * 3; y += sin(a) * 3; } linie(c, p); c.stroke(); }
    },
    "Text, der ausweicht"(c, t, f) {
      const X = 130 + sin(t * .8) * 62, Y = 65 + cos(t * 1.1) * 24; let i = 0;
      c.fillStyle = f.dim; for (let y = 12; y < 124; y += 11) for (let x = 16; x < 240;) { const b = 9 + zufall(i++) * 24, h = Math.sqrt(max(0, 900 - (y + 2 - Y) ** 2)); if (h && x + b > X - h && x < X + h) { x = max(x + 3, X + h + 2); continue; } c.fillRect(x, y, min(b, 244 - x), 4.5); x += b + 5; }
      c.fillStyle = f.warn; kreis(c, X, Y, 23);
    },
    "Eine einzige Linie"(c, t, f) {
      const m = .5 + .5 * sin(t * .7); c.strokeStyle = f.ink; c.lineWidth = 2;
      linie(c, Array.from({ length: 260 }, (_, i) => { const a = i / 260 * 2 * PI, h = [16 * sin(a) ** 3 * 3.1, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * 3.1], k = [cos(a) * (34 + 17 * cos(a * 5)) * 1.1, sin(a) * (34 + 17 * cos(a * 5)) * 1.1]; return [130 + h[0] * m + k[0] * (1 - m), 63 + h[1] * m + k[1] * (1 - m)]; }), true); c.stroke();
    },
    "Gesicht aus dem Namen"(c, t, f) {
      ["Ada", "Ben", "Cleo", "Dino"].forEach((n, i) => { wesen(c, 41 + i * 59, 56 + sin(t * 2 + i) * 2, 21, `hsl(${[205, 340, 95, 38][i]} 62% 72%)`, [2, 3, 4, 5][i], sin(t + i) * 2.4, (t + i * .7) % 3 < .14 ? .15 : 1); c.fillStyle = f.dim; c.font = "11px sans-serif"; c.textAlign = "center"; c.fillText(n, 41 + i * 59, 102); });
    },
    "Helfer mit Stimmung"(c, t, f) {
      const s = floor(t / 1.6) % 3; wesen(c, 92, 66 - (s === 2 ? abs(sin(t * 7)) * 9 : 0), 34, f.accent, 3, s === 1 ? sin(t * 5) * 6 : 0, s === 2 ? .35 : 1);
      ["Ich höre zu", "Ich suche", "Geschafft"].forEach((n, i) => { c.globalAlpha = i === s ? 1 : .3; c.fillStyle = f.ink; c.font = "600 12px sans-serif"; c.fillText(n, 154, 46 + i * 23); });
    },
    "Baum aus einem Link"(c, t, f) {
      const m = min(1, max(0, .5 + 1.1 * sin(t * .8 + .6))); c.globalAlpha = m; c.fillStyle = "#6d4d38"; c.fillRect(126, 78, 8, 38); c.globalAlpha = 1;
      let i = 0; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { i++; const ecke = [[0, 0], [10, 0], [0, 10]].find(([a, b]) => x >= a && x < a + 5 && y >= b && y < b + 5); if (ecke ? max(abs(x - ecke[0] - 2), abs(y - ecke[1] - 2)) === 1 : zufall(i) < .48) continue;
        const a = zufall(i + 300) * 2 * PI, r = Math.sqrt(zufall(i + 600)) * 40; c.fillStyle = m > .5 ? ["#e58fb0", "#f2b3c9", "#cf6f96"][i % 3] : f.ink; c.fillRect((74 + x * 7.5) * (1 - m) + (127 + cos(a) * r * 1.25) * m, (9 + y * 7.5) * (1 - m) + (46 + sin(a) * r) * m, 7, 7); }
    },
    "Bild aus einer Zahl"(c, t, f) {
      const n = 4821 + floor(t / 1.4) * 37, k = 5 + floor(zufall(n) * 7), h = zufall(n + 1) * 360, l = 27 + zufall(n + 2) * 15, b = 7 + zufall(n + 3) * 9;
      c.strokeStyle = "#5b8a63"; c.lineWidth = 3; linie(c, [[96, 126], [99, 96], [96, 58]]); c.stroke();
      for (let i = 0; i < k * 2; i++) { c.save(); c.translate(96, 54); c.rotate(i / k * PI + zufall(n) * 3); c.fillStyle = `hsl(${h + (i % 2) * 22} 58% ${i % 2 ? 76 : 64}% / .85)`; c.beginPath(); c.ellipse(0, -l * (i % 2 ? .5 : .62), b * .62, l * (i % 2 ? .46 : .6), 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = "#f3d27a"; kreis(c, 96, 54, 6); c.fillStyle = f.ink; c.font = "600 19px ui-monospace, Consolas, monospace"; c.fillText(n, 168, 62); c.fillStyle = f.dim; c.font = "11px sans-serif"; c.fillText("gibt es einmal", 168, 80);
    },
    "Seifenblasenfarben"(c, t) {
      c.fillStyle = "#0b0c10"; c.fillRect(0, 0, 260, 130); c.globalCompositeOperation = "lighter";
      [[88, 68, 44], [170, 54, 31], [205, 98, 16]].forEach(([x, y, r], i) => { const Y = y + sin(t + i * 2) * 4, a = t * .5 + i, g = c.createConicGradient(a, x, Y); ["#38c6f4", "#a45cff", "#ff5fa8", "#ffc857", "#4be3a0", "#38c6f4"].forEach((v, k) => g.addColorStop(k / 5, v)); for (let q = 0; q < 9; q++) { c.strokeStyle = g; c.globalAlpha = .55 / (q + 1); c.lineWidth = 2.4; c.beginPath(); c.arc(x, Y, r * (1 - q * .055), 0, 7); c.stroke(); } c.globalAlpha = .8; c.fillStyle = "#fff"; kreis(c, x - r * .42, Y - r * .5, r * .07); });
    },
    "Bleistiftwelt"(c, t, f) {
      const k = floor(t * 6), w = (i) => (zufall(i + k * 13) - .5) * 2.2, o = [[130, 16], [188, 40], [130, 64], [72, 40]], u = [[72, 40], [130, 64], [130, 120], [72, 94]], r = [[130, 64], [188, 40], [188, 94], [130, 120]]; c.strokeStyle = f.ink; c.lineWidth = .9; let i = 0;
      for (const p of [o, u, r]) for (let n = 0; n < 2; n++) { linie(c, p.map(([x, y]) => [x + w(i++), y + w(i++)]), true); c.stroke(); }
      for (let q = 0; q < 13; q++) { const x = 74 + q * 4.3, y = 41 + q * 1.8; linie(c, [[x + w(i++), y + 2], [x + w(i++), y + 52]]); c.stroke(); } c.globalAlpha = .45; for (let q = 0; q < 6; q++) { const x = 137 + q * 9; linie(c, [[x + w(i++), 61 - q * 3.7], [x + w(i++), 114 - q * 3.7]]); c.stroke(); }
    },
    "Video als Block"(c, t, f) {
      const s = (t * 5) % 15; for (let i = 14; i >= 0; i--) { const x = 54 + i * 6, y = 38 - i * 1.9, an = abs(i - s) < .8; c.globalAlpha = an ? 1 : .24; c.fillStyle = an ? "#24435f" : f.tief; c.strokeStyle = an ? f.ink : f.dim; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, 76, 58, 4); c.fill(); c.stroke(); c.fillStyle = f.warn; kreis(c, x + 12 + i * 3.7, y + 44 - sin(i / 14 * PI) * 28, 5); }
    },
    "Das Jahr als Skyline"(c, t, f) {
      for (let i = 0; i < 38; i++) { const h = (12 + zufall(i) ** 2 * 74 * (.5 + .5 * sin(i * .2 + 1) ** 2)) * min(1, max(.12, t * 1.6 % 6 - i * .05)), x = 14 + i * 6.2; c.fillStyle = i % 7 === 3 ? f.accent : f.dim; c.fillRect(x, 116 - h, 5, h); c.fillStyle = f.warn; for (let y = 112; y > 120 - h; y -= 7) if (zufall(i * 31 + y) > .55) c.fillRect(x + 1.5, y, 2, 2.4); }
      c.fillStyle = f.faint; c.fillRect(8, 116, 244, 1.4);
    },
    "Töne, die fallen"(c, t, f) {
      for (let i = 0; i < 9; i++) { const x = 26 + i * 26, p = (t * .55 + zufall(i) * 2) % 1.25; c.strokeStyle = f.line; c.lineWidth = 1; linie(c, [[130, 8], [x, 106]]); c.stroke(); c.fillStyle = p > 1 ? `hsl(${200 + i * 16} 80% 72%)` : f.faint; c.fillRect(x - 11, 108, 22, 14); if (p < 1) { c.fillStyle = `hsl(${200 + i * 16} 80% 72%)`; kreis(c, 130 + (x - 130) * p * p, 8 + 98 * p * p, 3.6); } }
      c.fillStyle = f.ink; kreis(c, 130, 8, 3);
    },
    "Weltkugel mit Zeitregler"(c, t, f) {
      const P = (l, b) => { const a = l + t * .4; return [130 + 46 * cos(b) * sin(a), 56 - 46 * sin(b), cos(b) * cos(a)]; }; c.strokeStyle = f.line; c.lineWidth = 1; c.beginPath(); c.arc(130, 56, 46, 0, 7); c.stroke();
      for (let l = 0; l < 12; l++) { linie(c, Array.from({ length: 19 }, (_, i) => P(l * PI / 6, (i - 9) * PI / 18)).filter((p) => p[2] > 0)); c.stroke(); } for (const b of [-.9, -.45, 0, .45, .9]) { c.beginPath(); c.ellipse(130, 56 - 46 * sin(b), 46 * cos(b), 2, 0, 0, 7); c.stroke(); }
      const s = (t * .16) % 1; for (let i = 0; i < 16; i++) { const p = P(zufall(i) * 6.3, (zufall(i + 20) - .5) * 2); if (p[2] > 0 && i / 16 < s + .2) { c.fillStyle = i % 3 ? f.accent : f.warn; kreis(c, p[0], p[1], 2.8); } }
      c.fillStyle = f.faint; c.fillRect(60, 117, 140, 2.4); c.fillStyle = f.ink; kreis(c, 60 + 140 * s, 118, 5);
    },
    "Gerät, das aufklappt"(c, t, f) {
      const o = .5 + .5 * sin(t * 1.1), b = 58 * o, k = 10 * (1 - o); c.fillStyle = "#24435f"; c.strokeStyle = f.ink; c.lineWidth = 2;
      c.beginPath(); c.roundRect(130, 20, 58, 90, 8); c.fill(); c.stroke(); flaeche(c, "#2f5b80", [[130, 20], [130 - b, 20 - k], [130 - b, 110 + k], [130, 110]]); c.stroke();
      c.fillStyle = f.warn; kreis(c, 154, 52, 11); c.fillStyle = "#5fd49a"; c.fillRect(140, 80, 38, 6); c.fillRect(140, 91, 25, 6); if (o > .25) { c.globalAlpha = o; c.fillStyle = "#cfe3f5"; for (let i = 0; i < 4; i++) c.fillRect(130 - b * .84, 38 + i * 17, b * .66, 7); }
    },
    "Farben vom Hintergrundbild"(c, t) {
      const h = (205 + floor(t / 1.8) * 95) % 360, q = (s, l) => `hsl(${h} ${s}% ${l}%)`, g = c.createLinearGradient(0, 0, 260, 130); g.addColorStop(0, q(55, 30)); g.addColorStop(1, `hsl(${h + 45} 60% 62%)`); c.fillStyle = g; c.fillRect(0, 0, 260, 130);
      c.fillStyle = q(35, 13); c.beginPath(); c.roundRect(34, 24, 150, 84, 9); c.fill(); c.fillStyle = q(60, 72); c.fillRect(48, 40, 52, 7); c.fillStyle = q(25, 48); for (const [y, b] of [[56, 108], [66, 92], [76, 116]]) c.fillRect(48, y, b, 4); c.fillStyle = q(75, 62); c.beginPath(); c.roundRect(48, 88, 38, 12, 6); c.fill(); c.fillStyle = q(35, 13); c.beginPath(); c.roundRect(198, 24, 30, 84, 9); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = `hsl(${h + i * 14} 62% 66%)`; kreis(c, 213, 39 + i * 18, 6); }
    },
    "Modus mit eigener Stimmung"(c, t) {
      const text = "Es war ein stiller Morgen,\nund niemand wollte etwas.", n = floor(t * 9 + 27) % 66; c.fillStyle = "#e9dfc8"; c.fillRect(0, 0, 260, 130); c.fillStyle = "#d8cbac"; for (let i = 0; i < 90; i++) c.fillRect(zufall(i) * 260, zufall(i + 99) * 130, 1.4, 1.4);
      c.fillStyle = "#3a3127"; c.font = "12px 'Courier New', monospace"; text.slice(0, n).split("\n").forEach((z, i, a) => { c.fillText(z, 34, 56 + i * 22); if (i === a.length - 1) c.fillRect(36 + c.measureText(z).width, 46 + i * 22, 7, 12); });
    },
  };
})();
