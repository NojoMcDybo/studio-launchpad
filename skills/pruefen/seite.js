// Seiten-Prüfstand: im Browser auf der offenen Seite ausführen (Konsole oder Browser-Werkzeug), je Breite einmal: 360, 768, 1280, 1920.
// Ändert nichts und gibt eine Liste zurück. Leere Listen heißen: nichts gefunden.
(() => {
  const name = (el) => { const t = (el.textContent || el.getAttribute("aria-label") || el.alt || "").trim().replace(/\s+/g, " ").slice(0, 40); return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : ""}${t ? ` „${t}“` : ""}`; };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; };
  // Farben über eine 1×1-Fläche lesen: versteht auch oklch(), color-mix() und Namen
  const flaeche = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const farbe = (c) => { flaeche.clearRect(0, 0, 1, 1); flaeche.fillStyle = "#000"; flaeche.fillStyle = c; flaeche.fillRect(0, 0, 1, 1); const [r, g, b, a] = flaeche.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const ueber = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3])).concat(1);
  const hell = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kontrast = (a, b) => { const [x, y] = [hell(a), hell(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // Hintergrund von unten nach oben zusammensetzen; bei Bild, Verlauf oder Glas ist er nicht berechenbar
  const grund = (el) => {
    const stapel = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== "none" || (s.backdropFilter && s.backdropFilter !== "none")) return null;
      const c = farbe(s.backgroundColor);
      if (c[3] > 0) stapel.push(c);
      if (c[3] === 1) break;
    }
    return stapel.reduceRight((u, o) => ueber(o, u), matchMedia("(prefers-color-scheme: dark)").matches && getComputedStyle(document.documentElement).colorScheme.includes("dark") ? [18, 18, 18, 1] : [255, 255, 255, 1]);
  };

  const breite = document.documentElement.clientWidth;
  const ergebnis = { breite, adresse: location.pathname, ueberlauf: [], zerrissen: [], kontrast: [], vonHandAnsehen: [], kleineZiele: [], ohneBeschriftung: [], aufbau: [], fremdeServer: [] };

  if (document.documentElement.scrollWidth > breite + 1) for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.right > breite + 1 && sichtbar(el) && ![...el.children].some((k) => k.getBoundingClientRect().right > breite + 1)) ergebnis.ueberlauf.push(`${name(el)} ragt ${Math.round(r.right - breite)} px hinaus`);
  }

  const gesehen = new Set(), lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (lauf.nextNode()) {
    const el = lauf.currentNode.parentElement;
    if (!lauf.currentNode.data.trim() || gesehen.has(el) || !sichtbar(el) || el.closest("script,style,noscript,[aria-hidden=true],:disabled")) continue;
    gesehen.add(el);
    const s = getComputedStyle(el), u = grund(el);
    if (!u) { ergebnis.vonHandAnsehen.push(name(el)); continue; }
    const px = parseFloat(s.fontSize), gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const k = kontrast(ueber(farbe(s.color), u), u);
    if (k < (gross ? 3 : 4.5)) ergebnis.kontrast.push(`${name(el)}: ${k.toFixed(2)} statt ${gross ? 3 : 4.5}`);
  }

  // Wörter, die mitten im Wort umbrechen (ohne Trennstrich)
  for (const el of document.querySelectorAll("h1,h2,h3,button,a[href],label,th,td,li")) {
    if (!sichtbar(el) || getComputedStyle(el).hyphens === "auto") continue;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) for (const m of w.currentNode.data.matchAll(/[\p{L}\d]{4,}/gu)) {
      const r = new Range(); r.setStart(w.currentNode, m.index); r.setEnd(w.currentNode, m.index + m[0].length);
      const zeilen = [...r.getClientRects()].filter((x) => x.width > 0);
      if (zeilen.some((x) => x.top > zeilen[0].top + zeilen[0].height / 2) && !ergebnis.zerrissen.includes(m[0])) ergebnis.zerrissen.push(m[0]);
    }
  }
  for (const el of document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[role=button],[tabindex='0']")) {
    if (!sichtbar(el)) continue;
    const r = el.getBoundingClientRect(), imText = el.tagName === "A" && getComputedStyle(el).display === "inline";
    if (breite < 800 && !imText && (r.width < 44 || r.height < 44)) ergebnis.kleineZiele.push(`${name(el)}: ${Math.round(r.width)} × ${Math.round(r.height)}`);
    const text = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.title || el.textContent.trim() || el.labels?.length || el.querySelector("img[alt]:not([alt='']),svg title") || (el.tagName === "INPUT" && /submit|button/.test(el.type) && el.value);
    if (!text) ergebnis.ohneBeschriftung.push(name(el));
  }
  for (const b of document.images) if (!b.hasAttribute("alt")) ergebnis.ohneBeschriftung.push(`Bild ${b.src.split("/").pop().slice(0, 40)}`);

  if (!document.documentElement.lang) ergebnis.aufbau.push("Sprache der Seite fehlt (lang)");
  if (!document.title.trim()) ergebnis.aufbau.push("Titel fehlt");
  const h1 = document.querySelectorAll("h1").length;
  if (h1 !== 1) ergebnis.aufbau.push(`${h1} Hauptüberschriften statt einer`);
  if (!document.querySelector("main")) ergebnis.aufbau.push("kein Hauptbereich (main)");
  ergebnis.fremdeServer = [...new Set(performance.getEntriesByType("resource").map((r) => new URL(r.name, location.href)).filter((u) => /^https?:$/.test(u.protocol) && u.host !== location.host).map((u) => u.host))];
  for (const k of ["ueberlauf", "zerrissen", "kontrast", "vonHandAnsehen", "kleineZiele", "ohneBeschriftung"]) if (ergebnis[k].length > 15) ergebnis[k] = [...ergebnis[k].slice(0, 15), `und ${ergebnis[k].length - 15} weitere`];
  return ergebnis;
})();
