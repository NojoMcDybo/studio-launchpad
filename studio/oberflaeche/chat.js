// Schreibleiste, Post, Gespräche und das Live-Gespräch. Was gesagt wurde, kommt aus Claudes eigener Mitschrift, deshalb ist es im Studio, in der Claude-App und am Handy dasselbe.
// Diktieren übernimmt die Claude-App (rechte Strg-Taste halten), Vorlesen die Stimmen von Windows.
import { $, S, el, fuelle, gehe, hinweis, sende, symbol } from "./app.js";
import { bewege, rein } from "./bewegung.js";
import { gesicht } from "./gesicht.js";
import { partikel } from "./partikel.js";

let T = { da: true, post: [], leute: [] }, feld, zielwahl, ziel = "", selbst = false, seite = "", bereich = "", bilder = [], vorschau, livefeld, liveText, liveStatus, sendeUhr, modus, modell, senden, spricht = false, vorher = new Map(), postStand = "", wahlStand = "";
const leiste = $("#leiste"), postfach = $("#post"), live = $("#live");
const name = (id) => T.leute.find((w) => w.id === id)?.titel ?? S.sitzungen.find((s) => s.id === id)?.titel ?? "Mitarbeiter";
/** alle, denen man schreiben kann: Team, dann ruhende Sitzungen aus der Claude-App */
const adressen = () => [...T.leute.filter((w) => !w.drueben || w.id === "desktop" || !S.sitzungen.find((s) => s.id === w.id)?.arbeitet), ...S.sitzungen.filter((s) => !s.eltern && !s.studio && !s.arbeitet)].map((x) => [x.id, x.titel]);

/** Markdown wie in der Claude-App, immer als Text eingesetzt */
const kopiere = async (t) => { try { await navigator.clipboard.writeText(t); hinweis("Kopiert."); } catch { hinweis("Kopieren hat nicht geklappt."); } };
function inline(z) {
  return z.split(/(\[\[[^\]]+\]\]|`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s<>()"`]*[^\s<>()"`.,;:!?])/).filter(Boolean).map((x) => {
    if (x.startsWith("[[")) { const n = x.slice(2, -2); return S.eintraege.has(n) ? el("button.verweis", { type: "button", onclick: () => gehe(n, "wissen") }, n) : n; }
    if (x.startsWith("`") && x.length > 2) return el("code", {}, x.slice(1, -1));
    if (x.startsWith("**") && x.length > 4) return el("strong", {}, ...inline(x.slice(2, -2)));
    const [, t, u] = /^\[([^\]]+)\]\((\S+)\)$/.exec(x) ?? [, x, x];
    // Adressen werden kopiert statt geöffnet: im Programmfenster läuft nur das Studio
    return /^https?:\/\//.test(u) ? el("button.verweis", { type: "button", title: `Adresse kopieren: ${u}`, onclick: () => kopiere(u) }, t) : t === x ? x : el("code", { title: u }, t);
  });
}
export function text(t) {
  const aus = [], reihe = (z) => z.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim()); let l = null;
  for (const [i, block] of t.split(/^```[^\n]*\n?/m).entries()) {
    l = null;
    if (i % 2) { const c = block.trimEnd(); if (c) aus.push(el("div.codeblock", {}, el("pre", { tabIndex: 0 }, c), knopf("document", "Kopieren", () => kopiere(c)))); continue; }
    const zeilen = block.split("\n");
    for (let n = 0; n < zeilen.length; n++) {
      const z = zeilen[n], p = /^(\s*)(?:[-*•]|(\d+)[.)])\s+(.*)/.exec(z);
      if (p) { const art = p[2] ? "ol" : "ul", tief = p[1].length > 1 && l; if (!tief && l?.localName !== art) aus.push((l = el(art))); l.append(el(tief ? "li.tief" : "li", !tief && p[2] > 1 ? { value: +p[2] } : {}, ...inline(p[3]))); continue; }
      if (z.trim().startsWith("|") && /^\s*\|?\s*:?-+/.test(zeilen[n + 1] ?? "")) {
        const kopf = reihe(z), zeile = []; for (n += 2; zeilen[n]?.trim().startsWith("|"); n++) zeile.push(reihe(zeilen[n])); n--; l = null;
        aus.push(el("div.tabelle", { tabIndex: 0 }, el("table", {}, el("thead", {}, el("tr", {}, ...kopf.map((x) => el("th", {}, ...inline(x))))), el("tbody", {}, ...zeile.map((q) => el("tr", {}, ...q.map((x) => el("td", {}, ...inline(x))))))))); continue;
      }
      if (!z.trim()) continue; // Leerzeile zwischen Punkten trennt die Liste nicht
      l = null; const h = /^#+\s+(.*)/.exec(z), q = /^>\s?(.*)/.exec(z);
      aus.push(h ? el("h4", {}, ...inline(h[1])) : q ? el("blockquote", {}, ...inline(q[1])) : /^\s*(-{3,}|\*{3,})\s*$/.test(z) ? el("hr") : el("p", {}, ...inline(z)));
    }
  }
  return aus;
}
const knopf = (n, titel, f, w = {}) => el("button.rund", { type: "button", title: titel, "aria-label": titel, onclick: f, ...w }, symbol(n));
const auswahl = (label, wert, l, f) => { const s = el("select", { "aria-label": label, title: label, onchange: (e) => f(e.target.value) }, ...l.map(([v, n]) => el("option", { value: v }, n))); s.value = wert; return s; };

// ---- Freigaben und Rückfragen, an jeder Stelle gleich
function frageKarte(w, f, mitName) {
  const sag = (d) => sende("/api/team/antwort", { an: w.id, id: f.id, ...d }), kopf = el("div.wer", {}, mitName && gesicht(w.id, 44, { nah: true }), el("div", {}, mitName && el("small", {}, w.titel), el("strong", {}, f.titel)));
  if (!f.wahl) return el("div.frage", { "data-k": f.id }, kopf, el("pre", { tabIndex: 0 }, f.inhalt), f.immer && el("small", {}, `„Immer“ gilt nur in diesem Gespräch für: ${f.immer}`), el("div.zwei", {}, el("button.knopf", { type: "button", onclick: () => sag({ ja: false }) }, "Ablehnen"), f.immer && el("button.knopf", { type: "button", onclick: () => sag({ ja: true, immer: true }) }, "Immer erlauben"), el("button.knopf.voll", { type: "button", onclick: () => sag({ ja: true }) }, "Erlauben")));
  const wahl = new Map(), fertig = el("button.knopf.voll", { type: "button", disabled: true, onclick: () => sag({ ja: true, antworten: Object.fromEntries(f.wahl.map((q) => [q.frage, [...wahl.get(q.frage)].join(", ")])) }) }, "Antworten"), pruefe = () => (fertig.disabled = f.wahl.some((q) => !wahl.get(q.frage)?.size));
  return el("div.frage", { "data-k": f.id }, kopf, ...f.wahl.flatMap((q) => {
    wahl.set(q.frage, new Set()); const m = wahl.get(q.frage), frei = el("input", { type: "text", placeholder: "Eigene Antwort", "aria-label": `Eigene Antwort: ${q.frage}`, maxLength: 1000, oninput: () => { m.clear(); for (const b of reihe.children) b.setAttribute("aria-pressed", "false"); if (frei.value.trim()) m.add(frei.value.trim()); pruefe(); } });
    const reihe = el("div.antworten", {}, ...q.antworten.map((a) => el("button", { type: "button", "aria-pressed": "false", onclick: (e) => { const b = e.currentTarget, an = m.has(a.name); if (!q.mehrere || frei.value) { m.clear(); frei.value = ""; for (const x of reihe.children) x.setAttribute("aria-pressed", "false"); } if (an) m.delete(a.name); else m.add(a.name); b.setAttribute("aria-pressed", String(!an)); pruefe(); } }, el("strong", {}, a.name), a.text && el("small", {}, a.text)))); return [el("p", {}, q.frage), reihe, frei];
  }), el("div.zwei", {}, el("button.knopf", { type: "button", onclick: () => sag({ ja: false }) }, "Überspringen"), fertig));
}
/** Was gerade verteilt wird und was dein Ja braucht, über der Schreibleiste */
function malePost() {
  const fragen = T.leute.filter((w) => bereich || w.id !== seite).flatMap((w) => w.fragen.map((f) => [w, f])), adr = adressen(), d = wer("desktop"), fehlt = !!d?.offen.length && !d.da && seite !== "desktop", stand = JSON.stringify([fehlt, T.post, fragen.map(([w, f]) => [w.id, f]), adr]); if (stand === postStand) return; postStand = stand;
  bewege(postfach, () => fuelle(postfach, fehlt && el("div.zettel.glas", { "data-k": "fehlt", "data-stand": "offen" }, symbol("warn"), el("div", {}, el("strong", {}, "Claude Desktop ist nicht verbunden"), el("small", {}, `Wartet auf ihn: ${d.offen[0].text.slice(0, 90)}`)), el("button.knopf", { type: "button", onclick: verbinde }, "Verbinden")), ...T.post.slice(-3).map((p) => el("div.zettel.glas", { "data-k": p.id, "data-stand": p.stand }, p.stand === "geht" && p.an !== "neu" ? gesicht(p.an, 44, { nah: true }) : symbol(p.stand === "offen" ? "warn" : p.an === "neu" ? "plus" : "user"),
    el("div", {}, el("strong", {}, p.stand === "sucht" ? "Claude sucht den Richtigen dafür …" : p.stand === "offen" ? "Noch nicht zugestellt" : p.an === "neu" ? `Neuer Mitarbeiter: ${p.titel}` : `Geht an ${name(p.an)}`), el("small", {}, p.grund || p.text.slice(0, 90))),
    auswahl("An jemand anderen geben", "", [["", p.stand === "offen" ? "An wen?" : "Ändern"], ...adr, ["neu", "Neuer Mitarbeiter"]], (an) => an && sende("/api/team/lenke", { id: p.id, an })), knopf("close", "Nicht senden, zurück in die Schreibleiste", async () => { if (await sende("/api/team/lenke", { id: p.id })) { feld.value = [p.text, feld.value].filter(Boolean).join("\n"); hoch(); feld.focus(); } }))),
    ...fragen.slice(0, 2).map(([w, f]) => { const k = frageKarte(w, f, true); k.classList.add("glas"); return k; })));
}

const verbinde = async () => { if (await sende("/api/team/claude", { an: "desktop" })) hinweis("Die Claude-App öffnet sich. Tippe dort /studio und schick es ab, dann holt sie sich die Aufträge."); };

// ---- Schreibleiste
const hoch = () => { feld.style.height = "auto"; feld.style.height = Math.min(170, feld.scrollHeight) + "px"; localStorage.setItem("entwurf", feld.value); maleSenden(); };
export function schreibe(vorgabe, an) { if (an !== undefined) { ziel = an; selbst = true; maleZiel(); } feld.value = vorgabe; hoch(); feld.focus({ preventScroll: true }); }
function maleZiel() {
  const l = [["", "Automatisch"], ...adressen(), ...(bereich && bereich !== "leitung" ? [["neu:" + bereich, `Jemand Neues: ${S.projekt.rollen[bereich].name}`]] : []), ["neu", "Neuer Mitarbeiter"]], da = (id) => l.some(([v]) => v === id);
  if (!da(ziel)) ziel = ""; if (!ziel && !selbst && seite && da(seite)) ziel = seite; // auf seiner Seite geht es an ihn, sobald er erreichbar ist
  const w = wer(ziel), neu = JSON.stringify([l, ziel, seite, w?.modus, w?.modell, w?.drueben]); maleSenden(); if (neu === wahlStand) return; wahlStand = neu;
  modus.hidden = modell.hidden = !w || w.drueben; if (w) { modus.value = w.modus; modell.value = w.modell; }
  zielwahl.replaceChildren(...l.map(([v, n]) => el("option", { value: v }, n))); zielwahl.value = ziel; feld.placeholder = !ziel ? "Schreib los, Claude gibt es an den Richtigen" : ziel.startsWith("neu:") ? `Womit soll es bei „${S.projekt.rollen[bereich].name}“ losgehen?` : ziel === "neu" ? "Womit soll der Neue anfangen?" : `Nachricht an ${name(ziel)}`;
}
/** Wie in der Claude-App: arbeitet er und das Feld ist leer, hält der Knopf ihn an */
const haelt = () => !!wer(ziel)?.an && !feld.value.trim() && !bilder.length;
function maleSenden() { const h = haelt(), t = h ? "Anhalten" : "Senden"; if (senden.title === t) return; senden.title = t; senden.setAttribute("aria-label", t); senden.replaceChildren(symbol(h ? "stop" : "up")); }
/** Auf der Seite eines Mitarbeiters geht die Nachricht an ihn, sonst verteilt Claude */
export function richte(id, b = "") { if (seite === id && bereich === b) return; seite = id; bereich = b; ziel = id; selbst = false; maleZiel(); malePost(); }
async function los(t = feld.value.trim(), an = ziel) {
  if (!t && !bilder.length) return false; if (!(await sende("/api/team/sage", { text: t, an: an || undefined, bilder: bilder.map(({ typ, daten }) => ({ typ, daten })) }))) return false;
  if (t === feld.value.trim()) { feld.value = ""; hoch(); } bilder = []; maleBilder(); if (ziel === "neu") { ziel = seite; maleZiel(); } return true;
}
async function nimmBilder(l) {
  for (const d of l) { if (!/^image\/(png|jpeg|webp|gif)$/.test(d.type) || bilder.length >= 6) continue; if (d.size > 5e6 || bilder.reduce((a, b) => a + b.daten.length, d.size * 1.4) > 18e6) { hinweis("Das Bild ist zu groß (höchstens 5 MB je Bild)."); continue; } const u = await new Promise((j) => { const r = new FileReader(); r.onload = () => j(r.result); r.readAsDataURL(d); }); bilder.push({ typ: d.type, daten: u.split(",")[1], url: u }); }
  maleBilder();
}
const maleBilder = () => { maleSenden(); vorschau.hidden = !bilder.length; vorschau.replaceChildren(...bilder.map((b, i) => el("button", { type: "button", "aria-label": `Bild ${i + 1} entfernen`, title: "Entfernen", onclick: () => { bilder.splice(i, 1); maleBilder(); } }, el("img", { src: b.url, alt: "" }), symbol("close")))); };
function baue() {
  feld = el("textarea", { id: "feld", rows: 1, "aria-label": "Nachricht", maxLength: 20000, value: localStorage.getItem("entwurf") ?? "", oninput: hoch, onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); los(); } }, onpaste: (e) => { const f = [...e.clipboardData.files]; if (f.length) { e.preventDefault(); nimmBilder(f); } } });
  zielwahl = el("select.an", { "aria-label": "An wen", title: "An wen", onchange: (e) => { ziel = e.target.value; selbst = true; maleZiel(); feld.focus(); } }); vorschau = el("div.anhang", { hidden: true });
  const datei = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, hidden: true, onchange: (e) => { nimmBilder(e.target.files); e.target.value = ""; } });
  modus = auswahl("Wie selbstständig", "", [["", "Fragt vorher"], ["acceptEdits", "Darf Dateien ändern"], ["auto", "Arbeitet selbstständig"], ["plan", "Plant nur"]], (v) => sende("/api/team/einstellen", { an: ziel, modus: v }));
  modell = auswahl("Modell", "", [["", "Standardmodell"], ["opus", "Opus"], ["sonnet", "Sonnet"], ["haiku", "Haiku"]], (v) => sende("/api/team/einstellen", { an: ziel, modell: v }));
  senden = el("button.rund.voll", { type: "submit" });
  leiste.append(el("button.partikelknopf", { type: "button", title: "Live-Gespräch beginnen", "aria-label": "Live-Gespräch beginnen", onclick: beginne }, partikel(58, () => (T.leute.some((w) => w.an) ? "denkt" : "bereit"))),
    el("form", { onsubmit: (e) => { e.preventDefault(); if (haelt()) sende("/api/team/halt", { an: ziel }); else los(); } }, vorschau, feld, datei, el("div.fuss", {}, knopf("plus", "Bild anhängen", () => datei.click()), zielwahl, modus, el("i.luft"), modell, senden)));
  leiste.ondragover = (e) => e.preventDefault(); leiste.ondrop = (e) => { if (e.dataTransfer.files.length) { e.preventDefault(); nimmBilder(e.dataTransfer.files); } };
  new ResizeObserver(() => document.documentElement.style.setProperty("--leiste", leiste.offsetHeight + "px")).observe(leiste);
  livefeld = el("textarea", { rows: 2, "aria-label": "Gesprochener Text", placeholder: "Rechte Strg-Taste halten und sprechen", maxLength: 20000, oninput: hoere, onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sprichAb(); } } });
  liveText = el("div.gesagt", { role: "log", "aria-label": "Antwort" }); liveStatus = el("p.status", { role: "status" });
  live.append(partikel(420, liveLage), liveStatus, liveText, livefeld, el("p.klein", {}, "Diktiert wird mit der Claude-App. Einmal einschalten: Einstellungen › Desktop app › Quick write › Dictate anywhere."), el("button.knopf", { type: "button", onclick: beende }, "Gespräch beenden"));
  live.onkeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); beende(); } }; hoch(); maleZiel();
}

// ---- Live-Gespräch: sprechen, kurze Pause, abschicken, Antwort hören, weitersprechen
const liveLage = () => (spricht ? "spricht" : livefeld?.value ? "hoert" : T.post.length || T.leute.some((w) => w.an) ? "denkt" : "bereit");
const maleLive = () => { if (!live.hidden) liveStatus.textContent = T.leute.some((w) => w.fragen.length) ? "Jemand braucht dein Ja. Beende kurz das Gespräch, dann siehst du die Karte." : { spricht: "Claude spricht, rede einfach dazwischen", hoert: "Ich höre zu", denkt: "Einen Moment …", bereit: "Ich bin da" }[liveLage()]; };
function beginne() { live.hidden = false; document.body.classList.add("im-gespraech"); for (const e of document.querySelectorAll("#seite, #seitenleiste, #leiste, #post")) e.inert = true; liveText.replaceChildren(); livefeld.value = ""; livefeld.focus(); maleLive(); }
function beende() { clearTimeout(sendeUhr); if (livefeld.value.trim()) { feld.value = [feld.value, livefeld.value.trim()].filter(Boolean).join("\n"); hoch(); } speechSynthesis?.cancel(); spricht = false; live.hidden = true; document.body.classList.remove("im-gespraech"); for (const e of document.querySelectorAll("#seite, #seitenleiste, #leiste, #post")) e.inert = false; $(".partikelknopf").focus(); }
function hoere() { if (spricht) speechSynthesis.cancel(); clearTimeout(sendeUhr); if (livefeld.value.trim()) sendeUhr = setTimeout(sprichAb, 1800); maleLive(); }
async function sprichAb() { clearTimeout(sendeUhr); const t = livefeld.value.trim(); if (!t) return; if (await los(t, ziel || "claude")) { // ohne Verteilen, das spart Sekunden; Aufträge gibt Claude selbst weiter
    livefeld.value = ""; liveText.replaceChildren(el("div.blase.person", {}, t)); } maleLive(); }
function sprich(t) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g, " ").replace(/\[\[|\]\]|[*`#_]/g, "").replace(/https?:\S+/g, "").slice(0, 1500)), v = speechSynthesis.getVoices().filter((x) => x.lang.startsWith("de"));
  u.lang = "de-DE"; u.voice = v.find((x) => /Natural/i.test(x.name)) ?? v.find((x) => /Katja/i.test(x.name)) ?? v[0] ?? null; u.rate = 1.05;
  u.onstart = () => { spricht = true; maleLive(); }; u.onend = u.onerror = () => { spricht = speechSynthesis.speaking; maleLive(); }; speechSynthesis.speak(u);
}
async function lies(w) { await new Promise((j) => setTimeout(j, 900)); const l = await hole(w.id), m = l.findLast((x) => x.von === "claude"); if (!m || live.hidden) return; liveText.replaceChildren(el("div.blase.claude", {}, el("small", {}, w.titel), ...text(m.text))); sprich((w.id === "claude" ? "" : w.titel + " sagt: ") + m.text); }

// ---- Verlauf eines Mitarbeiters
const hole = async (id) => { try { const r = await fetch("/api/gespraech?id=" + encodeURIComponent(id)); return r.ok ? await r.json() : []; } catch { return []; } };
const TAT = { befehl: ["einen Befehl ausgeführt", "Befehle ausgeführt"], quelle: ["eine Datei gelesen", "Dateien gelesen"], schreiben: ["eine Datei geändert", "Dateien geändert"], bild: ["ein Bild angesehen", "Bilder angesehen"], netz: ["einmal im Browser nachgesehen", "Mal im Browser nachgesehen"], agent: ["einen Helfer losgeschickt", "Helfer losgeschickt"], blender: ["einen Schritt in Blender gemacht", "Schritte in Blender gemacht"], unreal: ["einen Schritt in Unreal gemacht", "Schritte in Unreal gemacht"], godot: ["einen Schritt in Godot gemacht", "Schritte in Godot gemacht"], higgsfield: ["einen Schritt in Higgsfield gemacht", "Schritte in Higgsfield gemacht"] };
/** eine graue Zeile für alles, was zwischen zwei Sätzen getan wurde; aufklappen zeigt die Schritte */
function taten(alle, offen, wach) {
  const k = alle[0].id, zahl = new Map(), jetzt = wach && alle.findLast((x) => x.stand === "läuft"), fehler = alle.filter((x) => x.stand === "fehler").length;
  for (const x of alle) { const a = TAT[x.art] ? x.art : "befehl"; zahl.set(a, (zahl.get(a) ?? 0) + 1); }
  const satz = jetzt ? jetzt.text : alle.length === 1 ? alle[0].text : [...zahl].map(([a, n]) => (n === 1 ? TAT[a][0] : `${n} ${TAT[a][1]}`)).join(", ");
  return el("details.tut", { open: offen.has(k), ontoggle: (e) => (e.currentTarget.open ? offen.add(k) : offen.delete(k)) }, el("summary", {}, el(jetzt ? "span.laeuft" : "span", {}, satz[0].toUpperCase() + satz.slice(1)), fehler > 0 && el("small.fehler", {}, fehler === 1 ? "ein Fehler" : `${fehler} Fehler`), symbol("next")),
    el("ol", {}, ...alle.map((x) => el("li", { "data-stand": x.stand }, el("p", {}, x.text), x.dauer >= 1000 && el("small", {}, x.dauer < 60e3 ? `${Math.round(x.dauer / 1000)} s` : `${Math.round(x.dauer / 60e3)} Min.`), x.fehler && el("small.fehler", {}, x.fehler), x.bild && el("img", { src: x.bild, alt: x.text, loading: "lazy" })))));
}
const zeit = (t) => new Date(t).toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit" });
/** Füllt liste mit dem Gespräch; auf() holt nach, was neu ist. Fertiges und Laufendes liegen getrennt, damit beim Mitlesen nichts zuklappt und markierter Text markiert bleibt */
export function gespraech(id, liste) {
  let l = [], nr = -1, da = false, altStand = "", stand = "", holt = false, bekannt = 0, mitgelesen = false; const alt = el("div.teil"), neues = el("div.teil"), offen = new Set();
  const tief = () => liste.scrollHeight - liste.scrollTop - liste.clientHeight, runter = el("button.rund.runter", { type: "button", hidden: true, title: "Zum Ende", "aria-label": "Zum Ende", onclick: () => { liste.scrollTop = 1e9; } }, symbol("next"));
  liste.append(alt, neues); liste.addEventListener("scroll", () => { runter.hidden = tief() < 160; }, { passive: true });
  const male = () => {
    const w = T.leute.find((x) => x.id === id), wach = !!(w && !w.drueben ? w.an : S.sitzungen.find((s) => s.id === id)?.arbeitet), letzte = l.findLast((m) => m.von === "claude")?.text ?? "", offene = (w?.offen ?? []).filter((o) => !l.some((m) => m.von === "person" && Date.parse(m.t) > o.t - 5000 && m.text.slice(0, 200) === o.text.trim().slice(0, 200))), satz = w?.satz && !letzte.startsWith(w.satz.trim().slice(0, 400)) ? w.satz : "";
    const a = JSON.stringify([nr, l.length, da, wach, offene.length > 0]), n = JSON.stringify([satz, w?.fragen, offene, wach, w?.hinweis]); if (a === altStand && n === stand) return;
    const unten = tief() < 90 || !alt.childElementCount;
    if (a !== altStand) {
      altStand = a; const g = []; for (const m of l) { const v = g.at(-1); if (m.von === "tut" && v?.von === "tut") v.alle.push(m); else g.push({ ...m, alle: [m] }); }
      fuelle(alt, da && !l.length && !offene.length && el("p.leer", {}, "Noch kein Gespräch. Schreib unten los."), ...g.flatMap((m, i) => {
        if (m.von === "tut") return taten(m.alle, offen, wach && i === g.length - 1);
        if (m.von !== "claude") return el(`div.blase.${m.von}`, { title: zeit(m.t) }, m.text);
        return [el("div.blase.claude", {}, ...text(m.text)), (g[i + 1] ? g[i + 1].von === "person" : !wach) && el("div.danach", {}, knopf("document", "Antwort kopieren", () => kopiere(m.text)), el("time", {}, zeit(m.t)))];
      }));
      if (bekannt && !mitgelesen) for (const [i, e] of [...alt.children].slice(bekannt).entries()) rein(e, i); // was man schon Wort für Wort gelesen hat, erscheint nicht noch einmal
      bekannt = alt.childElementCount;
    }
    mitgelesen = !!satz; if (n !== stand) {
      stand = n; fuelle(neues, ...offene.map((o) => el("div.blase.person.offen", { title: "Wird zugestellt" }, o.text || `${o.bilder} Bilder`)), satz && el("div.blase.claude", {}, ...text(satz)),
        wach && !w?.fragen.length && el("div.denkt", {}, symbol("spark"), "Arbeitet …"), ...(w?.fragen ?? []).map((f) => frageKarte(w, f)), w?.hinweis && el("div.blase.hinweis", {}, w.hinweis));
    }
    if (unten || w?.fragen.length) liste.scrollTop = 1e9; runter.hidden = tief() < 160;
  };
  const auf = async () => { const n = S.sitzungen.find((s) => s.id === id)?.nr ?? 0; if (n !== nr && !holt) { holt = true; const x = await hole(id); holt = false; l = x; nr = n; da = true; } if (liste.isConnected) male(); };
  return { auf, male, runter };
}
export const wer = (id) => T.leute.find((w) => w.id === id);
/** Einstellungen eines Mitarbeiters */
export function einstellungen(id) {
  const w = wer(id); if (!w) return null;
  if (id === "desktop") return el("div.einstellungen", {}, w.da ? el("span.pille", {}, symbol("check"), "Verbunden") : el("button.pille", { type: "button", onclick: verbinde }, symbol("external"), "In der Claude-App verbinden"), w.da && el("button.pille", { type: "button", onclick: () => sende("/api/team/claude", { an: id }) }, symbol("external"), "In Claude öffnen"));
  
  return el("div.einstellungen", {}, id !== "claude" && el("label.pille", {}, symbol("user"), auswahl("Bereich", w.rolle, [["", "Ohne festen Bereich"], ...Object.entries(S.projekt.rollen).filter(([k]) => k !== "leitung").map(([k, r]) => [k, r.name])], async (v) => { if (!(await sende("/api/team/einstellen", { an: id, rolle: v }))) hinweis("Der Bereich lässt sich ändern, sobald er gerade nichts tut."); })), !w.drueben && el("button.pille", { type: "button", "aria-pressed": String(w.handy), title: w.verbunden ? `In der Claude-App auf dem Handy unter „${w.titel}“` : "Am Handy mitlesen, schreiben und bestätigen", onclick: () => sende("/api/team/einstellen", { an: id, handy: !w.handy }) }, symbol(w.verbunden ? "check" : "user"), w.verbunden ? "Handy verbunden" : w.handy ? "Handy an, sobald er arbeitet" : "Handy aus"),
    !w.an && w.benutzt > 0 && el("button.pille", { type: "button", title: "Dieselbe Unterhaltung in der Claude-App öffnen", onclick: async () => { if (await sende("/api/team/claude", { an: id })) hinweis("Öffnet sich in der Claude-App, mit dem ganzen Gespräch. Schreibst du hier wieder, macht er im Studio weiter."); } }, symbol("external"), "In Claude öffnen"),
    !w.an && id === "claude" && w.benutzt > 0 && el("button.pille", { type: "button", onclick: () => confirm("Neues Gespräch beginnen? Das alte bleibt in Claude und unter Studio/protokoll gespeichert.") && sende("/api/team/neu", { an: id }) }, symbol("refresh"), "Neues Gespräch"),
    !w.an && id !== "claude" && el("button.pille", { type: "button", onclick: async () => { if (confirm(`„${w.titel}“ aus dem Team nehmen? Das Gespräch bleibt in Claude und unter Studio/protokoll gespeichert.`) && (await sende("/api/team/entlassen", { an: id }))) gehe("", "team"); } }, symbol("close"), "Aus dem Team nehmen"));
}

export function nimm(t) {
  T = t; S.team = new Map(t.leute.map((w) => [w.id, w])); if (!t.da) hinweis("Claude Code wurde auf diesem PC nicht gefunden.");
  for (const w of t.leute) { if (vorher.get(w.id) && !w.an && !live.hidden) lies(w); vorher.set(w.id, w.an); }
  maleZiel(); malePost(); maleLive();
}
export const auf = () => { maleZiel(); malePost(); };
baue();
