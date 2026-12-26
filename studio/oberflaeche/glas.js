// Echtes Liquid Glass für .glas: Brechung an der gewölbten Kante, Spiegelung im Rand, Lichtkante folgt der Maus.
// Weiterentwickelt aus nojo-ui.ts liquid(): dort nur Brechung, hier zusätzlich Spiegelbild und Milchglas im selben Filter.
// Braucht Chromium (Edge, WebView2). Anderswo bleibt weiches Milchglas aus stil.css.
const NS = "http://www.w3.org/2000/svg", filter = new Map();
const kann = CSS.supports("backdrop-filter", "url(#n)") && /Chrome\/\d+/.test(navigator.userAgent) && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
let ablage, nr = 0;

/** Zwei Verschiebungskarten und die Deckkraft der Spiegelung für eine Fläche w × h mit Rundung r */
function karten(w, h, r, dick) {
  // Große Flächen mit halber Karte: Chromium lädt sie bei jedem Bild neu, in voller Größe fiel die Seite von 144 auf 25 Bilder je Sekunde
  const f = w * h > 20000 ? 0.5 : 1, W = Math.ceil(w * f), H = Math.ceil(h * f), hw = w / 2, hh = h / 2, B = Math.min(dick, Math.min(hw, hh) * 0.95), ZONE = 0.5, weit = Math.min(B * 3.4, Math.min(hw, hh) * 1.5);
  const sB = B * 2.7, sS = weit * 2.1, bre = new ImageData(W, H), spi = new ImageData(W, H), mas = new ImageData(W, H);
  bre.data.fill(128); spi.data.fill(128);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = (j * W + i) * 4, x = (i + 0.5) / f - hw, y = (j + 0.5) / f - hh, qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r;
    bre.data[k + 3] = spi.data[k + 3] = 255;
    const tief = r - Math.min(Math.max(qx, qy), 0) - Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    if (tief >= B) continue;
    let nx = 0, ny = 0; if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); nx = qx / l; ny = qy / l; } else if (qx > qy) nx = 1; else ny = 1;
    if (x < 0) nx = -nx; if (y < 0) ny = -ny;
    // Wölbung (Superellipse) → Neigung → Brechungsgesetz mit Glas (1,5) → Versatz am Boden
    const t = Math.min(1, Math.max(0.002, tief / B)), u = 1 - t, hoch = (1 - u ** 4) ** 0.25, neig = Math.atan((u ** 3 / (1 - u ** 4) ** 0.75) * 0.8), ab = Math.tan(neig - Math.asin(Math.sin(neig) / 1.5)) * B * (0.55 + 0.65 * hoch);
    bre.data[k] = 127.5 - (nx * ab / sB) * 255; bre.data[k + 1] = 127.5 - (ny * ab / sB) * 255;
    if (t < ZONE) { // außen im Rand spiegelt sich, was weiter innen liegt, seitenverkehrt
      const z = 1 - t / ZONE, zu = weit * z - tief; spi.data[k] = 127.5 - (nx * zu / sS) * 255; spi.data[k + 1] = 127.5 - (ny * zu / sS) * 255;
      const licht = -(nx * 0.45 + ny * 0.9); mas.data[k + 3] = 255 * Math.min(1, z ** 1.5 * (0.5 + 0.35 * Math.abs(licht)));
    }
  }
  const url = (b) => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d", { willReadFrequently: true }).putImageData(b, 0, 0); return c.toDataURL(); };
  return { bre: url(bre), spi: url(spi), mas: url(mas), sB, sS };
}

function hole(w, h, r, dick, milch) {
  const key = [w, h, r, dick, milch].join(); let f = filter.get(key);
  if (f) { filter.delete(key); filter.set(key, f); return f; } // zuletzt benutzt nach hinten
  if (!ablage) { ablage = document.createElementNS(NS, "svg"); ablage.setAttribute("class", "glasfilter"); ablage.setAttribute("aria-hidden", "true"); document.body.append(ablage); }
  const m = karten(w, h, r, dick), id = `glas${++nr}`, bild = (u, n) => `<feImage href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${n}"/>`;
  // Weichzeichnen macht den Rand durchsichtig; Deckkraft danach wieder auf 1 setzen
  ablage.insertAdjacentHTML("beforeend", `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${bild(m.bre, "b")}${bild(m.spi, "s")}${bild(m.mas, "m")}
    <feGaussianBlur in="SourceGraphic" stdDeviation="${milch}" result="w0"/><feComponentTransfer in="w0" result="w"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
    <feDisplacementMap in="w" in2="b" scale="${m.sB}" xChannelSelector="R" yChannelSelector="G" result="g0"/><feColorMatrix in="g0" type="saturate" values="1.5" result="g"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="1.4" result="k0"/><feComponentTransfer in="k0" result="k"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
    <feDisplacementMap in="k" in2="s" scale="${m.sS}" xChannelSelector="R" yChannelSelector="G" result="r0"/>
    <feComponentTransfer in="r0" result="r1"><feFuncR type="linear" slope="1.55" intercept=".05"/><feFuncG type="linear" slope="1.55" intercept=".05"/><feFuncB type="linear" slope="1.55" intercept=".05"/></feComponentTransfer>
    <feComposite in="r1" in2="m" operator="in" result="r"/><feMerge><feMergeNode in="g"/><feMergeNode in="r"/></feMerge></filter>`);
  f = { id }; filter.set(key, f);
  if (filter.size > 140) { const benutzt = new Set([...document.querySelectorAll(".glas")].map((e) => e.dataset.glas)); for (const [k, v] of filter) { if (filter.size <= 90) break; if (!benutzt.has(v.id)) { filter.delete(k); document.getElementById(v.id)?.remove(); } } }
  return f;
}

/** Einmal aufrufen: jedes .glas, auch später eingefügte, bekommt sein Glas vor dem ersten Bild */
export function glas() {
  if (!kann) return;
  const wende = (e) => {
    const w = Math.round(e.offsetWidth), h = Math.round(e.offsetHeight); if (w < 8 || h < 8) return;
    const st = getComputedStyle(e), r = Math.min(Math.round(parseFloat(st.borderTopLeftRadius) || 0), Math.floor(Math.min(w, h) / 2)), f = hole(w, h, r, +st.getPropertyValue("--dick") || 16, +st.getPropertyValue("--milch") || 0.6);
    if (e.dataset.glas === f.id) return;
    e.dataset.glas = f.id; e.style.setProperty("backdrop-filter", `url(#${f.id})`);
  };
  const uhr = new WeakMap(), ro = new ResizeObserver((l) => l.forEach(({ target: e }) => { clearTimeout(uhr.get(e)); uhr.set(e, setTimeout(() => e.isConnected && wende(e), e.dataset.glas ? 60 : 0)); }));
  const neu = (e) => { if (e.nodeType !== 1) return; for (const g of [...(e.matches(".glas") ? [e] : []), ...e.querySelectorAll(".glas")]) { wende(g); ro.observe(g); } };
  new MutationObserver((l) => { for (const m of l) m.addedNodes.forEach(neu); }).observe(document.body, { childList: true, subtree: true }); neu(document.body);

  // Licht: jede Kante leuchtet dort, wo sie zur Maus zeigt
  let mx = 0, my = 0, offen = false; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  addEventListener("pointermove", (ev) => {
    mx = ev.clientX; my = ev.clientY; if (offen) return; offen = true;
    requestAnimationFrame(() => { offen = false; for (const e of document.querySelectorAll(".glas")) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const a = Math.round((Math.atan2(mx - r.left - r.width / 2, r.top + r.height / 2 - my) * 180) / Math.PI / 5) * 5; if (e.dataset.a !== String(a)) { e.dataset.a = a; e.style.setProperty("--licht", a + "deg"); } } });
  }, { passive: true });
}
