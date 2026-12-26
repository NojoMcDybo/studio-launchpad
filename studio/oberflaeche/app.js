import { Netz } from "./netz.js";
import { SYMBOLE } from "./symbole.js";
import { glas } from "./glas.js";
import { lupe } from "./lupe.js";
import { bewege, flug, fuell, markiere, tupf } from "./bewegung.js";
import { farbe, gesicht, lage, stimmung, TUT } from "./gesicht.js";

export const $ = (s, w = document) => w.querySelector(s);
/** el("div.karte", { onclick }, "Text", kind): Text landet immer als Text, nie als HTML. */
export function el(art, werte = {}, ...kinder) {
  const [tag, ...klassen] = art.split("."), e = document.createElement(tag || "div");
  if (klassen.length) e.className = klassen.join(" ");
  for (const [k, v] of Object.entries(werte ?? {})) {
    if (v === undefined || v === null || (v === false && !(k in e))) continue;
    if (k.startsWith("on") || k in e && !["list", "role"].includes(k)) e[k] = v; else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false && k !== ""));
  return e;
}
export function symbol(n) { const v = document.createElement("template"); v.innerHTML = SYMBOLE[n] ?? ""; return v.content.firstElementChild ?? ""; }

// ---- Zustand
export const S = { projekt: { name: "", person: "", engine: "", naben: [], rollen: {}, tore: {}, staende: {}, welt: false }, team: new Map(), stufen: {}, verbindungen: {}, eintraege: new Map(), aufgaben: new Map(), sitzungen: [], aenderungen: [], fehler: [], da: false };
const SEITEN = { start: ["Übersicht", "apps"], team: ["Team", "user"], bereiche: ["Bereiche", "layout"], wissen: ["Wissen", "folder"], welt: ["Welt", "pin"] }; // Welt nur, wenn das Projekt eine eigene mitbringt
const seiten = () => Object.entries(SEITEN).filter(([k]) => k !== "welt" || S.projekt.welt);
export const ARTEN = { referenz: "Referenz", figur: "Figur", welt: "Welt", ort: "Ort", mission: "Mission", mechanik: "Mechanik", asset: "Asset", technik: "Technik", vergleich: "Vergleich", problem: "Problem", frage: "Frage", notiz: "Notiz" };
const RAEUME = { figur: ["Figuren", "user"], ort: ["Orte", "pin"], mission: ["Missionen", "flame"], mechanik: ["Mechaniken", "bolt"], referenz: ["Bilder und Vorbilder", "eye"], technik: ["Technik", "settings"], vergleich: ["So lösen es andere", "search"], problem: ["Probleme", "warn"], frage: ["Offene Fragen", "info"] };
const BEREICH_SYMBOL = { leitung: "kalender", recherche: "search", spieldesign: "bolt", geschichte: "document", welt: "pin", kunst: "eye", modelle: "wuerfel", licht: "sun", animation: "walk", film: "video", oberflaeche: "layout", ton: "volume", technik: "settings", werkzeuge: "sliders", test: "check", spieler: "heart", zugang: "mensch", sprachen: "forum", markt: "share", veroeffentlichung: "external" };
const STAND_SYMBOL = { abnahme: "eye", aendern: "edit", arbeit: "bolt", bereit: "timer", fertig: "check" };
const WEG = ["bereit", "arbeit", "abnahme", "aendern", "fertig"];
const REIHE = ["ziel", "grundlage", "richtung", "ausarbeiten", "idee", "offen", "verworfen"];
let chat, filter = "", artFilter = "", form = localStorage.getItem("wissen") === "netz" ? "netz" : "karten", seite, wahl = "", offen = "", ansicht = null, gruppe = "", blattStand = "", zieht = false;

const url = (p) => "/datei?p=" + encodeURIComponent(p), klein = (p) => url(p).replace("/datei", "/klein");
export const gehe = (name, s = seite) => { location.hash = encodeURIComponent(s) + (name ? "/" + encodeURIComponent(name) : ""); };
/** Aufgabe oder Tor über der jetzigen Seite öffnen, leer schließt */
const oeffne = (name) => { location.hash = [seite, wahl, name].map(encodeURIComponent).join("/").replace(/\/+$/, ""); };
const schliesse = () => (offen ? oeffne("") : gehe(""));
let figur = null; // woher die Figur kommt, wenn man jemanden öffnet
export const zu = (id) => { const c = [...document.querySelectorAll("#seite .gesicht")].find((x) => x.dataset.wer === id); figur = c && { id, c, von: c.getBoundingClientRect() }; gehe(id, "mitarbeiter"); };
const vor = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? "gerade eben" : s < 3600 ? `vor ${Math.floor(s / 60)} Min.` : s < 86400 ? `vor ${Math.floor(s / 3600)} Std.` : new Date(t).toLocaleDateString("de-DE"); };
const dauer = (ms) => (ms < 1000 ? "" : ms < 60e3 ? `${Math.round(ms / 1000)} s` : `${Math.floor(ms / 60e3)} Min.`);
const uhr = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Was die Mitarbeiter in den letzten drei Minuten angefasst haben: Eintrag → [{ id, titel }] */
export function aktiv() {
  const m = new Map();
  for (const s of S.sitzungen) if (s.arbeitet) for (const e of s.ereignisse) if (e.stand === "läuft" || Date.now() - Date.parse(e.t) < 180e3) for (const n of e.eintraege) if (S.eintraege.has(n)) { const l = m.get(n) ?? []; if (!l.some((x) => x.id === s.id)) l.push({ id: s.id, titel: s.titel, art: e.art }); m.set(n, l); }
  return m;
}
export const frisch = () => new Set(S.aenderungen.filter((a) => Date.now() - a.t < 90e3).map((a) => a.name));
export const passt = (e) => (!artFilter || e.art === artFilter) && (!filter || `${e.name} ${e.art} ${e.text} ${e.gilt_fuer ?? ""} ${S.stufen[e.bewertung].name}`.toLowerCase().includes(filter));

// ---- Bausteine
export async function sende(pfad, d = {}) {
  try {
    const r = await fetch(pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
    if (!r.ok) throw new Error((await r.json()).fehler ?? r.status);
    return true;
  } catch (e) { hinweis(`Das hat nicht geklappt: ${e.message}. Läuft das Studio noch?`); return false; }
}
const bewerte = (name, bewertung, felder = {}) => sende("/api/bewerten", { name, bewertung, ...felder });
let hinweisUhr;
export function hinweis(t) { const h = $("#hinweis"); h.textContent = t; h.hidden = false; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => (h.hidden = true), 9000); }
/** Bereich neu füllen, ohne Fokus und Scrollstand zu verlieren; während ein Knopf gedrückt ist, wartet es auf die nächste Meldung */
export function fuelle(w, ...neu) {
  if (w.matches(":active") && w.childElementCount) return;
  const y = w.scrollTop, alt = [...w.querySelectorAll("button")], i = alt.indexOf(document.activeElement), text = alt[i]?.textContent;
  w.replaceChildren(...neu.flat().filter((k) => k || k === 0)); w.scrollTop = y;
  if (i >= 0) { const l = [...w.querySelectorAll("button")]; (l.find((b) => b.textContent === text) ?? l[i])?.focus({ preventScroll: true }); }
}
/** Karten abgleichen: gleiche Karte bleibt stehen (samt Glas), nur geänderter Inhalt wird ersetzt. l: [{ k, art, d, baue, werte }] */
function karten(w, l) {
  const da = new Map([...w.children].map((e) => [e.dataset.k, e]));
  l.forEach(({ k, art, d, baue, werte }, i) => {
    let e = da.get(k); da.delete(k); const stand = JSON.stringify(d);
    if (!e) { e = el(art, werte); e.dataset.k = k; }
    if (e.stand !== stand && !(e.stand && e.matches(":active"))) { e.stand = stand; fuelle(e, ...[baue(e)].flat()); }
    if (w.children[i] !== e) w.insertBefore(e, w.children[i] ?? null);
  });
  for (const e of da.values()) e.remove();
}
export function stufe(e, lang = true) {
  const s = S.stufen[e.bewertung], v = !e.bestaetigt && e.bewertung !== "offen";
  return el("span.stufe", { "data-b": e.bewertung, title: s.kurz + (v ? " (Vorschlag von Claude, noch nicht von dir bestätigt)" : "") }, el("i.punkt"), lang && s.name, v && el("em", {}, lang ? "Vorschlag" : "?"));
}
export function bild(e, gross = false) {
  if (!e.bild) return null;
  if (e.bild.endsWith(".mp4")) return el("video.bild", { src: url(e.bild), muted: true, loop: true, playsInline: true, controls: gross, preload: "metadata", "aria-label": `Video: ${e.name}` });
  return el("img.bild", { src: gross ? url(e.bild) : klein(e.bild), "data-voll": url(e.bild), alt: gross ? `Bild zu ${e.name}` : "", tabindex: gross ? 0 : null, role: gross ? "button" : null, "aria-label": gross ? `Bild zu ${e.name} groß ansehen` : null, decoding: "async", draggable: false });
}
/** Beispielbilder zu einem Eintrag: eigene Einträge mit Bild, die zu ihm gehören. Verbindliches zuerst, Verworfenes fehlt. */
const beispiele = (e) => [...S.eintraege.values()].filter((x) => x.bild && x.bewertung !== "verworfen" && x.links.some((l) => l.typ === "gehoert_zu" && l.zu === e.name)).sort((a, b) => S.stufen[b.bewertung].rang - S.stufen[a.bewertung].rang);
/** das eigene Bild oder das erste Beispielbild */
const schau = (e) => (e.bild ? e : beispiele(e).find((x) => !x.bild.endsWith(".mp4")) ?? e);
const kurztext = (e) => e.text.split(/^#/m)[0].replace(/[*`]|\[\[|\]\]/g, "").trim();
/** Bilder ohne Urteil, die mit demselben Thema zuerst */
const unbewertet = (nach) => { const t = nach?.links.find((l) => l.typ === "gehoert_zu")?.zu, w = (e) => (t && e.links.some((l) => l.zu === t) ? 0 : 1); return [...S.eintraege.values()].filter((e) => e.bild && e.bewertung === "offen" && e.name !== nach?.name).sort((a, b) => w(a) - w(b)); };
const verweis = (name) => (S.eintraege.has(name) ? el("button.verweis", { type: "button", onclick: () => gehe(name) }, name + (S.eintraege.get(name).art === "frage" ? "?" : "")) : el("span.leer", {}, name));
const koepfe = (l, g = 26) => l?.length > 0 && el("span.koepfe", { title: l.map((x) => x.titel).join(", ") }, ...l.slice(0, 3).map((x) => gesicht(x.id, g, { nah: true, name: `${x.titel} arbeitet daran` })));

// ---- Team
const jetzt = (s) => s.plan.find((p) => p.stand === "in_progress")?.text ?? s.ereignisse[0]?.titel ?? "";
const rolle = (id) => S.projekt.rollen[S.team.get(id)?.rolle]?.name;
const lageschild = (s, l) => el("span.lage", { "data-lage": l.fehler ? "fehler" : l.art }, symbol(l.symbol), l.wort, l.art === "ruht" && s.zuletzt > 0 && `, ${vor(s.zuletzt)}`);
const helfer = (s) => S.sitzungen.filter((x) => x.eltern === s.id && (x.arbeitet || Date.now() - x.zuletzt < 3600e3));
const gefuellt = new Map();
function balken(s) {
  const f = s.plan.filter((p) => p.stand === "completed").length;
  if (!s.plan.length) return null;
  const i = el("i"), k = s.id + "/" + (seite === "mitarbeiter"), bis = f / s.plan.length; fuell(i, gefuellt.get(k) ?? bis, bis); gefuellt.set(k, bis);
  return el("div.fortschritt", {}, el("div.balken", { role: "progressbar", "aria-label": "Plan", "aria-valuemin": 0, "aria-valuemax": s.plan.length, "aria-valuenow": f }, i), el("small", {}, `${f} von ${s.plan.length} Schritten`));
}
/** Karte eines Mitarbeiters; gross = mit Bildschirm und letzten Schritten */
function mitarbeiter(s, gross) {
  const l = lage(s), h = helfer(s), b = s.ereignisse.find((e) => e.bild), sagt = s.sagt;
  stimmung(s.id, l); for (const x of h) stimmung(x.id, lage(x));
  const letzte = s.ereignisse.slice(0, 3);
  return { k: s.id, art: `article.karte.mensch${gross ? ".gross" : ""}.glas`, d: [l, s.titel, rolle(s.id), jetzt(s), s.plan, b?.bild, letzte.map((x) => [x.id, x.stand]), h.map((x) => [x.id, lage(x).wort]), l.art === "arbeitet" ? 0 : vor(s.zuletzt), l.art === "wartet" && sagt, gross],
    baue: (k) => {
      const schild = lageschild(s, l), neu = l.fehler ? "fehler" : l.art; if (k.dataset.lage && k.dataset.lage !== neu) tupf(schild);
      k.style.setProperty("--wer", farbe(s.id)); k.dataset.lage = neu;
      return [el("div.kopf", {}, gesicht(s.id, gross ? 124 : 92, { nah: false }), el("div", {}, schild, el("h3", {}, el("button.ganz", { type: "button", onclick: () => zu(s.id) }, s.titel)), rolle(s.id) && el("p.rolle-name", {}, rolle(s.id)), el("p.was", {}, l.art === "wartet" && sagt ? sagt.replace(/[*#`]|\[\[|\]\]/g, "").slice(0, 180) : jetzt(s)))),
        balken(s), gross && b && el("img.schirm", { src: b.bild, alt: "Zuletzt gesehen: " + b.titel }),
        gross && letzte.length > 0 && el("ol.schritte", {}, ...letzte.map(schritt)),
        h.length > 0 && el("div.helfer", {}, ...h.slice(0, gross ? 6 : 3).map((x) => el("button.pille", { type: "button", onclick: () => zu(x.id), title: x.titel }, gesicht(x.id, 24, { nah: true }), x.titel.slice(0, 26), el("small", {}, lage(x).wort)))),
        !gross && b && l.art === "arbeitet" && el("img.schirm.klein", { src: b.bild, alt: "" })];
    } };
}
function schritt(e) {
  const t = TUT[e.art] ?? TUT.befehl;
  return el("li", { "data-stand": e.stand }, symbol(e.stand === "fehler" ? "warn" : t[3]), el("span", {}, e.titel, e.fehler && el("small.fehler", {}, "Fehler: " + e.fehler)), el("time", {}, e.stand === "läuft" ? "läuft" : uhr(e.t) + (dauer(e.dauer ?? 0) && ` · ${dauer(e.dauer)}`)));
}

const ANFANG = [["spark", "Die Spielidee", "Hilf mir, die Spielidee in einem Satz festzuhalten. Es geht um "], ["eye", "Das Zielbild", "Hilf mir, ein Zielbild festzulegen: So soll das fertige Spiel aussehen: "], ["search", "Ein Vergleich", "Vergleiche, wie große Studios das gelöst haben, bevor wir etwas bauen: "]];
// ---- Seiten: jede baut sich einmal auf und liefert { auf(wissenNeu), weg }
const SEITE = {
  start(w) {
    const kopf = el("header.titel"), team = el("div.reihe.team"), gitter = el("div.gitter"); w.append(kopf, team, gitter);
    const modell = el("div.modell", {}, el("p.leer", {}, "Das Tal wird aufgebaut …")); let tot = false, da = false;
    const zeigeWelt = () => import("/welt/welt.js").then((m) => m.welt()).then((x) => { if (tot) return; modell.replaceChildren(); x.zeige(modell, true); x.setze(""); }).catch((e) => { console.error(e); modell.replaceChildren(el("p.leer", {}, "Die 3D-Ansicht konnte nicht starten.")); });
    return { weg: () => (tot = true), auf() {
      const h = new Date().getHours(), an = S.sitzungen.filter((s) => s.arbeitet).length, warten = S.sitzungen.filter((s) => !s.eltern && lage(s).art === "wartet"), unb = [...S.eintraege.values()].filter((e) => !e.bestaetigt && e.bewertung !== "verworfen"), probleme = [...S.eintraege.values()].filter((e) => e.art === "problem" && e.bewertung !== "verworfen");
      fuelle(kopf, el("h1", {}, h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend", ", ", S.projekt.person), el("div.pillen", {},
        pille(an ? "bolt" : "timer", S.da ? (an ? mehr(an, "arbeitet", "arbeiten") : "Alle ruhen") : "Keine Verbindung", () => gehe("", "team"), an ? "an" : ""), aufAbnahme().length > 0 && pille("eye", `${aufAbnahme().length} zur Abnahme`, () => gehe("", "bereiche"), "wartet"), warten.length > 0 && pille("forum", mehr(warten.length, "wartet auf dich", "warten auf dich"), () => gehe("", "team"), "wartet"),
        naechstesTor() && pille("fahne", `Unterwegs zu: ${S.projekt.tore[naechstesTor()].name}`, () => gehe("", "bereiche")), unbewertet().length > 0 && pille("eye", mehr(unbewertet().length, "Bild bewerten", "Bilder bewerten"), () => gehe(unbewertet()[0].name, "wissen"), "wartet"), pille("check", `${unb.length} ohne dein Urteil`, () => gehe("", "wissen")), probleme.length > 0 && pille("warn", mehr(probleme.length, "Problem", "Probleme"), () => raum("problem"))));
      const haupt = S.sitzungen.filter((s) => !s.eltern), l = haupt.filter((s) => lage(s).art !== "ruht"); karten(team, (l.length ? l : haupt).slice(0, 3).map((s) => mitarbeiter(s, false)));
      if (!haupt.length) fuelle(team, el("p.leer", {}, "In den letzten 36 Stunden hat niemand am Projekt gearbeitet. Schreib unten, womit es losgehen soll."));
      const ziel = S.eintraege.get("Zielbild"), urteil = unb.filter((e) => e.bild && !e.bild.endsWith(".mp4")).sort((a, b) => S.stufen[b.bewertung].rang - S.stufen[a.bewertung].rang).slice(0, 4), neu = S.aenderungen.slice(0, 5);
      const wo = [...aktiv()].filter(([n]) => S.eintraege.get(n)?.ort);
      karten(gitter, [
        S.projekt.welt && { k: "welt", art: "article.karte.weltkarte.glas", d: wo, baue: () => [modell, el("div.unten", {}, el("h3", {}, el("button.ganz", { type: "button", onclick: () => gehe("", "welt") }, "Die Welt")), el("p", {}, wo.length ? `Gerade in Arbeit: ${wo.map(([n]) => n).join(", ")}` : "Das Tal, so wie es heute im Spiel steht"))] },
        ziel && { k: "ziel", art: "article.karte.bildkarte.glas", d: ziel.bild ?? "", baue: () => [bild(ziel), el("div.unten", {}, el("h3", {}, el("button.ganz", { type: "button", onclick: () => gehe("Zielbild") }, "Zielbild")), el("p", {}, ziel.bild ? "Daran messen wir alles" : "Hier fehlt noch ein Bild davon, wie das fertige Spiel aussehen soll."))] },
        !urteil.length && { k: "los", art: "article.karte.los.glas", d: "", baue: () => [el("h3", {}, "Womit anfangen?"), el("p.unter", {}, "Ein Klick legt dir den Satz unten in die Schreibleiste. Ändere ihn, wie du magst."), ...ANFANG.map(([s, n, t]) => el("button.schritt", { type: "button", onclick: () => frage(t) }, symbol(s), el("span", {}, el("strong", {}, n), el("small", {}, t))))] },
        urteil.length > 0 && { k: "urteil", art: "article.karte.urteile.glas", d: urteil.map((e) => [e.name, e.bewertung]), baue: () => [el("h3", {}, "Stimmt das so?"), el("p.unter", {}, "Claudes Vorschläge. Ein Klick bestätigt."), ...urteil.map((e) => el("div.urteil", {}, bild(e), el("div", {}, el("button.verweis", { type: "button", onclick: () => gehe(e.name) }, e.name), stufe(e)), e.bewertung !== "offen" && el("button.rund", { type: "button", title: `„${S.stufen[e.bewertung].name}“ bestätigen`, "aria-label": `${e.name}: „${S.stufen[e.bewertung].name}“ bestätigen`, onclick: () => bewerte(e.name, e.bewertung) }, symbol("check"))))] },
        { k: "neu", art: "article.karte.neues.glas", d: [neu, Math.floor(Date.now() / 60e3)], baue: () => [el("h3", {}, "Zuletzt bewegt"), neu.length ? el("ul", {}, ...neu.map((a) => el("li", {}, verweis(a.name), el("small", {}, `${a.was}, ${vor(a.t)}`)))) : el("p.unter", {}, "Seit dem Start hat sich noch nichts geändert.")] },
      ].filter(Boolean));
      if (!da && S.projekt.welt) { da = true; setTimeout(zeigeWelt, 700); } // erst wenn die Seite steht
    } };
  },

  team(w) {
    const kopf = el("header.titel", {}, el("h1", {}, "Team"), el("p", {}, "Jede Sitzung ist ein Mitarbeiter. Farbe und Figur zeigen, wer es ist, Gesicht und Haltung, was gerade passiert.")), platz = el("div"); w.append(kopf, platz);
    const G = [["arbeitet", "Arbeiten gerade"], ["wartet", "Warten auf dich"], ["ruht", "Ruhen"]].map(([k, t]) => { const l = el("div.reihe.team"), s = el("section.gruppe", {}, el("h2", {}, t), l); platz.append(s); return [k, s, l]; });
    return { auf() { for (const [k, s, l] of G) { const x = S.sitzungen.filter((a) => !a.eltern && lage(a).art === k); s.hidden = !x.length; karten(l, x.map((a) => mitarbeiter(a, k !== "ruht"))); } } };
  },

  wissen(w) {
    const platz = el("div.brett"), titel = el("h1"), feld = el("input", { id: "suche", type: "search", placeholder: "Suchen", "aria-label": "Im Wissen suchen", value: filter, oninput: (e) => { filter = e.target.value.trim().toLowerCase(); suche(); } });
    const wahlK = el("div.wahl", { role: "group", "aria-label": "Darstellung" }, ...[["karten", "Karten"], ["netz", "Netz"]].map(([k, n]) => el("button", { type: "button", "data-f": k, onclick: () => { form = k; localStorage.setItem("wissen", k); netz?.weg(); netz = null; platz.replaceChildren(); suche(); } }, n)));
    const art = el("select", { "aria-label": "Nach Art filtern", onchange: (e) => { artFilter = e.target.value; suche(); leiste(); } }, el("option", { value: "" }, "Alle Arten"), ...Object.entries(ARTEN).map(([k, n]) => el("option", { value: k }, n)));
    const durch = el("button.pille.glas", { type: "button", onclick: () => gehe(unbewertet()[0].name) });
    w.append(el("header.titel.mitleiste", {}, el("div.zeile", {}, titel, durch), el("div.werkzeug.glas", {}, wahlK, art, feld)), platz); let netz = null, alt = "", kacheln = new Map();
    const suche = () => bewege($("#seite"), () => auf(true));
    const auf = (wissen) => {
      titel.textContent = RAEUME[artFilter]?.[0] ?? ARTEN[artFilter] ?? "Wissen"; art.value = artFilter; const nochOffen = unbewertet().length; durch.hidden = !nochOffen; durch.replaceChildren(symbol("eye"), mehr(nochOffen, "Bild bewerten", "Bilder bewerten")); w.classList.toggle("mit-netz", form === "netz"); platz.className = form;
      for (const b of wahlK.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.f === form)); markiere(wahlK, $(`[data-f="${form}"]`, wahlK));
      if (form === "netz") { netz ??= new Netz(platz); return netz.setze(wahl); }
      if (zieht) return;
      const a = aktiv(), f = frisch(), neu = JSON.stringify([[...a], [...f], filter, artFilter]); if (!wissen && neu === alt) return; alt = neu;
      const treffer = [...S.eintraege.values()].filter(passt), vorige = kacheln; kacheln = new Map();
      const zeige = (e) => { const d = JSON.stringify([e, schau(e).bild, a.get(e.name), f.has(e.name)]), v = vorige.get(e.name), k = v?.d === d ? v.k : kachel(e, a.get(e.name), f.has(e.name)); kacheln.set(e.name, { d, k }); return k; };
      fuelle(platz, ...REIHE.map((k) => {
        const l = treffer.filter((e) => e.bewertung === k).sort((x, y) => !!schau(y).bild - !!schau(x).bild); if (!l.length && (filter || artFilter)) return null;
        const b = el("section.bahn", { "data-b": k, ondragover: (ev) => { ev.preventDefault(); b.classList.add("drueber"); }, ondragleave: (ev) => { if (!b.contains(ev.relatedTarget)) b.classList.remove("drueber"); }, ondrop: (ev) => { ev.preventDefault(); b.classList.remove("drueber"); const n = ev.dataTransfer.getData("text/plain"), e = S.eintraege.get(n); if (e && e.bewertung !== k) bewerte(n, k); } },
          el("h2", {}, el("i.punkt"), S.stufen[k].name, el("small", {}, `${S.stufen[k].kurz} · ${l.length}`)), el("div.kacheln", {}, ...l.map(zeige)));
        return b;
      }), !treffer.length && el("p.leer", {}, "Dazu gibt es noch keinen Eintrag."));
    };
    return { auf, weg: () => netz?.weg() };
  },

  welt(w) {
    const platz = el("div.buehne", {}, el("p.leer", {}, "Das Tal wird aufgebaut …")), blicke = el("div.blicke.glas", { role: "group", "aria-label": "Blick" }), reihe = el("div.missionen"); w.append(el("h1.sr", {}, "Die Welt"), platz, blicke, reihe);
    let x, tot = false;
    import("/welt/welt.js").then((m) => m.welt()).then((v) => { if (tot) return; x = v; platz.replaceChildren(); x.zeige(platz, false); blicke.append(...x.blicke.map((n) => el("button", { type: "button", onclick: () => x.flieg(n) }, n))); if (!wahl) x.flieg("Ganzes Tal"); auf(); }).catch((e) => { console.error(e); platz.replaceChildren(el("p.leer", {}, "Die 3D-Ansicht konnte nicht starten: " + e.message)); });
    const auf = () => {
      x?.setze(wahl); // @ davor: nur hinfliegen, kein Blatt öffnen
      karten(reihe, [...S.eintraege.values()].filter((e) => e.art === "mission").sort((a, b) => S.stufen[b.bewertung].rang - S.stufen[a.bewertung].rang).map((e) => ({ k: e.name, art: "article.karte.mission.glas", d: [e, schau(e).bild], baue: () => [bild(schau(e)) ?? symbol("flame"), el("div", {}, el("h3", {}, el("button.ganz", { type: "button", onclick: () => gehe(e.name) }, e.name)), stufe(e), el("small", {}, "Timer: " + (e.timer ?? "offen")))] })));
    };
    return { auf, weg: () => (tot = true) };
  },

  /** Der Weg des Spiels, alle Aufgaben auf einer Tafel, darunter die Bereiche */
  bereiche(w) {
    const weg = el("section.karte.weg.glas", { "data-k": "weg" }), t = tafel(true), platz = el("div.gruppen"), filter = el("div.filter", { role: "group", "aria-label": "Aufgaben filtern" }), G = new Map();
    w.append(el("header.titel", {}, el("h1", {}, "Bereiche"), el("p", {}, "Links geplant, rechts abgenommen. Abnehmen kannst nur du.")), weg, el("section.gruppe", {}, el("div.kopfzeile", {}, el("h2", {}, "Aufgaben"), filter), t.w), el("section.gruppe", {}, el("h2", {}, "Alle Bereiche"), platz));
    for (const [k, r] of Object.entries(S.projekt.rollen)) { if (!G.has(r.gruppe)) { const l = el("div.felder"); platz.append(el("section.karte.gruppenkarte.glas", {}, el("h3", {}, r.gruppe), l)); G.set(r.gruppe, [l, []]); } G.get(r.gruppe)[1].push(k); }
    for (const n of ["", ...G.keys()]) filter.append(el("button.pille", { type: "button", "data-g": n, onclick: () => { gruppe = n; bewege($("#seite"), auf); } }, n || "Alle", el("small")));
    const auf = () => {
      const tore = Object.entries(S.projekt.tore), jetzt = naechstesTor(), fertig = tore.filter(([k]) => torStand(k) === "fertig").length, neu = JSON.stringify(tore.map(([k]) => torStand(k)));
      if (weg.stand !== neu) {
        weg.stand = neu; const i = el("i"), bis = fertig / tore.length; fuell(i, gefuellt.get("tore") ?? 0, bis); gefuellt.set("tore", bis);
        fuelle(weg, el("div.balken", { "aria-hidden": "true" }, i), el("ol", {}, ...tore.map(([k, t]) => { const s = torStand(k); return el("li", { "data-stand": s === "fertig" ? "fertig" : k === jetzt ? "jetzt" : "" }, el("button", { type: "button", onclick: () => oeffne("tor:" + k) }, el("span.kreis", {}, symbol(s === "fertig" ? "check" : "fahne")), el("strong", {}, t.name), el("small", {}, s === "fertig" ? "abgenommen" : s === "abnahme" ? "wartet auf dein Ja" : t.kurz))); })));
      }
      const alle = [...S.aufgaben.values()], von = (a) => S.projekt.rollen[a.bereich].gruppe; if (gruppe && !alle.some((a) => von(a) === gruppe)) gruppe = "";
      for (const b of filter.children) { const n = alle.filter((a) => !b.dataset.g || von(a) === b.dataset.g).length; b.setAttribute("aria-pressed", String(b.dataset.g === gruppe)); b.hidden = !n && !!b.dataset.g; b.lastChild.textContent = n; }
      t.auf(alle.filter((a) => !gruppe || von(a) === gruppe));
      for (const [l, ks] of G.values()) karten(l, ks.map((k) => {
        const r = S.projekt.rollen[k], leute = imBereich(k), auf = alle.filter((x) => x.bereich === k && !x.tor), zahl = WEG.map((s) => [s, auf.filter((x) => x.stand === s).length]).filter(([, n]) => n), spaeter = tore.findIndex(([t]) => t === r.ab) > tore.findIndex(([t]) => t === jetzt) && jetzt;
        return { k: "b:" + k, art: "article.feld", d: [leute.map((s) => [s.id, s.titel]), zahl, spaeter], baue: (e) => { e.dataset.leer = String(!leute.length && !auf.length); return [
          el("span.zeichen", {}, symbol(BEREICH_SYMBOL[k])), el("div", {}, el("h4", {}, el("button.ganz", { type: "button", title: r.kurz, onclick: () => gehe(k, "bereich") }, r.name)),
            zahl.length ? el("div.anteile", { role: "img", "aria-label": zahl.map(([s, n]) => `${n} ${S.projekt.staende[s]}`).join(", ") }, ...zahl.flatMap(([s, n]) => Array.from({ length: n }, () => el("i", { "data-stand": s })))) : el("small", {}, spaeter ? `ab „${S.projekt.tore[r.ab].name}“` : r.kurz)), koepfe(leute, 30), auf.length > 0 && el("strong.zahl", {}, auf.length)]; } };
      }));
    };
    return { auf };
  },

  /** Ein Bereich: seine Aufgaben auf der Tafel, wer hier arbeitet, was geprüft wird */
  bereich(w) {
    const k = wahl, r = S.projekt.rollen[k], t = tafel(false), leute = el("div.reihe.team"), wissen = el("section.karte.glas", { "data-k": "wissen" }), leer = el("section.karte.glas", { "data-k": "leer" }, el("h3", {}, "Noch keine Aufgabe"), el("p.unter", {}, "Ein Klick legt dir den Satz unten in die Schreibleiste."),
      ...[["spark", "Vorschlagen lassen", `Schau dir den Stand des Spiels an und schlag mir drei Aufgaben für den Bereich „${r.name}“ vor, mit „Fertig, wenn …“.`], ["check", "Vorhandenes prüfen", `Prüf, was wir im Bereich „${r.name}“ schon haben, Punkt für Punkt gegen die Prüfpunkte, und leg mir das Ergebnis zur Abnahme vor.`]].map(([s, n, t]) => el("button.schritt", { type: "button", onclick: () => frage(t) }, symbol(s), el("span", {}, el("strong", {}, n), el("small", {}, t)))));
    w.append(el("header.titel", {}, el("button.pille.glas", { type: "button", onclick: () => gehe("", "bereiche") }, symbol("back"), "Alle Bereiche"), el("h1", {}, el("span.zeichen", {}, symbol(BEREICH_SYMBOL[k])), r.name), el("p", {}, r.kurz)), t.w, leer,
      el("div.drei-spalten", {}, el("section.gruppe", {}, el("h2", {}, "Wer hier arbeitet"), leute), el("section.karte.glas", { "data-k": "punkte" }, el("h3", {}, "Das wird geprüft"), el("ul.punkte", {}, ...r.punkte.map((p) => el("li", {}, el("i.punkt"), el("span", {}, p))))), wissen));
    return { auf() {
      const l = imBereich(k), frei = l.find((s) => S.team.has(s.id)); chat.richte(frei?.id ?? (k === "leitung" ? "claude" : "neu:" + k), k);
      const auf = [...S.aufgaben.values()].filter((a) => a.bereich === k); leer.hidden = auf.length > 0; t.w.hidden = !auf.length; t.auf(auf);
      if (l.length) karten(leute, l.map((s) => mitarbeiter(s, false))); else if (!leute.querySelector(".leer")) leute.replaceChildren(el("p.leer.karte.glas", {}, "Noch niemand. Schreib unten los, dann fängt hier jemand an."));
      const da = [...S.eintraege.values()].filter((e) => r.wissen.includes(e.art) && e.bewertung !== "verworfen").sort((a, b) => S.stufen[b.bewertung].rang - S.stufen[a.bewertung].rang).slice(0, 12), neu = JSON.stringify(da.map((e) => [e.name, e.bewertung])); wissen.hidden = !da.length;
      if (wissen.stand !== neu) { wissen.stand = neu; fuelle(wissen, el("h3", {}, "Wissen dazu"), el("div.marken", {}, ...da.map((e) => el("button.pille", { type: "button", onclick: () => gehe(e.name, "wissen"), "data-b": e.bewertung }, el("i.punkt"), e.name)))); }
    } };
  },

  /** Alles zu einem Mitarbeiter: Figur, was er tut, Bildschirm, Gespräch. Die Schreibleiste schreibt hier direkt an ihn. */
  mitarbeiter(w) {
    const id = wahl, links = el("div.akte"), kopf = el("header.karte.mensch.glas"), stellen = el("div.stellen"), rest = el("div.rest"), liste = el("div.verlauf", { role: "log", "aria-label": "Gespräch", tabIndex: 0 }), g = chat.gespraech(id, liste), gesichtGross = gesicht(id, 120), text = el("div.wer");
    kopf.append(gesichtGross, text, stellen); links.append(kopf, rest); w.append(el("section.karte.redet.glas", {}, liste, g.runter), links); let gewaehlt = "";
    const male = () => { const t = S.team.get(id), n = t && JSON.stringify([t.drueben, t.da, t.handy, t.verbunden, t.an, t.rolle, t.benutzt > 0]); if (n !== stellen.stand) { stellen.stand = n; fuelle(stellen, chat.einstellungen(id)); } g.male(); };
    const auf = () => {
      const s = S.sitzungen.find((x) => x.id === id); if (!s) { fuelle(text, el("h1", {}, "Nicht gefunden"), el("p", {}, "Dieser Mitarbeiter ist nicht mehr da. Sein Gespräch steht unter Studio/protokoll.")); return g.auf(); }
      const l = lage(s), h = helfer(s), bilder = s.ereignisse.filter((e) => e.bild).slice(0, 8), quellen = [...new Set(s.ereignisse.flatMap((e) => e.eintraege))].filter((n) => S.eintraege.has(n)).slice(0, 12), eltern = S.sitzungen.find((x) => x.id === s.eltern); stimmung(id, l); kopf.style.setProperty("--wer", farbe(id)); const schild = lageschild(s, l), art = l.fehler ? "fehler" : l.art; if (kopf.dataset.lage && kopf.dataset.lage !== art) tupf(schild); kopf.dataset.lage = art;
      const neu = JSON.stringify([s, l, h.map((x) => [x.id, lage(x).wort]), gewaehlt, S.team.get(id)?.drueben]);
      if (neu !== rest.stand) {
        rest.stand = neu; const b = bilder.find((x) => x.bild === gewaehlt) ?? bilder[0];
        fuelle(text, schild, el("h1", {}, s.titel), el("p.was", {}, jetzt(s)), balken(s), S.team.get(id)?.drueben && el("p.unter", {}, id === "desktop" ? "Bedient Bildschirm, Programme und Browser. Er sitzt in der Claude-App und holt sich seine Aufträge von hier." : "Ist gerade in der Claude-App. Schreibst du ihm hier, kommt er mit allem Neuen zurück ins Studio."), !s.studio && el("p.unter", {}, eltern ? `Hilft „${eltern.titel}“. Schreib am besten dort.` : s.arbeitet ? "Arbeitet gerade in der Claude-App. Sobald er fertig ist, kannst du ihm hier schreiben." : "Kommt aus der Claude-App. Schreibst du ihm hier, macht er mit seinem ganzen Wissen im Studio weiter. Das Original bleibt unverändert."));
        fuelle(rest, b && el("section.karte.glas", {}, el("h2", {}, "Bildschirm"), el("img.schirm", { src: b.bild, alt: b.titel, tabindex: 0, role: "button", title: "Groß ansehen" }), bilder.length > 1 && el("div.streifen", {}, ...bilder.map((x) => el("button", { type: "button", "aria-label": x.titel, title: x.titel, "aria-pressed": String(x === b), onclick: () => { gewaehlt = x.bild; auf(); } }, el("img", { src: x.bild, alt: "" }))))),
          s.plan.length > 0 && el("section.karte.glas", {}, el("h2", {}, "Plan"), el("ol.plan", {}, ...s.plan.map((p) => el("li", { "data-stand": p.stand }, el("span.sr", {}, { completed: "erledigt: ", in_progress: "jetzt: " }[p.stand] ?? "offen: "), p.text)))),
          (h.length > 0 || quellen.length > 0) && el("section.karte.glas", {}, h.length > 0 && el("h2", {}, "Helfer"), h.length > 0 && el("div.helfer", {}, ...h.map((x) => el("button.pille", { type: "button", onclick: () => zu(x.id) }, gesicht(x.id, 28, { nah: true }), x.titel, el("small", {}, lage(x).wort)))), quellen.length > 0 && el("h2", {}, "Benutztes Wissen"), quellen.length > 0 && el("div.marken", {}, ...quellen.map((n) => el("button.pille", { type: "button", onclick: () => gehe(n, "wissen"), "data-b": S.eintraege.get(n).bewertung }, el("i.punkt"), n)))),
          s.ereignisse.length > 0 && el("section.karte.glas", {}, el("div.zeile", {}, el("h2", {}, "Letzte Schritte"), S.projekt.welt && el("button.pille", { type: "button", onclick: () => gehe("@" + id, "welt") }, symbol("pin"), "In der Welt zeigen")), el("ol.schritte", {}, ...s.ereignisse.slice(0, 25).map(schritt))));
      }
      male(); g.auf();
    };
    return { auf, male, figur: gesichtGross };
  },
};
const pille = (s, t, f, an = "") => el("button.pille.glas", { type: "button", onclick: f, "data-an": an }, symbol(s), t);
const kachel = (e, wer, neu) => el("article.kachel", { "data-k": e.name, "data-b": e.bewertung, "data-aktiv": !!wer || null, "data-frisch": neu || null, draggable: true, ondragstart: (ev) => { ev.dataTransfer.setData("text/plain", e.name); ev.dataTransfer.effectAllowed = "move"; zieht = true; }, ondragend: () => (zieht = false) },
  bild(schau(e)), el("div", {}, el("h3", {}, el("button.ganz", { type: "button", onclick: () => gehe(e.name) }, e.name)), !schau(e).bild && el("p", {}, kurztext(e).slice(0, 110)), el("small", {}, ARTEN[e.art] ?? e.art, !e.bestaetigt && e.bewertung !== "offen" && " · Vorschlag")), wer && el("span.leser", { title: wer.map((x) => `${x.titel} ${TUT[x.art]?.[0] ?? "arbeitet hier"}`).join(", ") }, ...wer.slice(0, 2).map((x) => el("span", {}, gesicht(x.id, 76, { nah: false, name: `${x.titel} ${TUT[x.art]?.[0] ?? "arbeitet hier"}` }), symbol(TUT[x.art]?.[3] ?? "document")))));
function raum(a) { artFilter = a; filter = ""; form = "karten"; if (seite === "wissen") { zeichne(); } else gehe("", "wissen"); }

// ---- Blatt: Eintrag groß
function blatt() {
  const b = $("#blatt"), tor = offen.startsWith("tor:") && Object.hasOwn(S.projekt.tore, offen.slice(4)) && offen.slice(4), a = tor ? [...S.aufgaben.values()].find((x) => x.tor === tor) : S.aufgaben.get(offen), e = offen ? tor || a : !["mitarbeiter", "bereich"].includes(seite) && S.eintraege.get(wahl), wer = offen || wahl;
  if (!e) { if (b.open) b.close(); blattStand = ""; return; }
  const aus = offen ? blattAufgabe(a, tor || a.tor) : blattEintrag(e); if (aus.stand === blattStand) return;
  if (b.contains(document.activeElement) && document.activeElement.matches("input, textarea") && b.dataset.wer === wer) return; // beim Tippen nichts wegnehmen
  const gleich = b.open && b.dataset.wer === wer; blattStand = aus.stand; b.dataset.wer = wer; b.className = "glas eintrag"; b.setAttribute("aria-label", offen ? aus.name : e.name);
  const rolle = gleich ? $(".rolle", b)?.scrollTop : 0, r = el("div.rolle", { tabIndex: 0 }, ...aus.baue().filter(Boolean));
  if (gleich && b.matches(":active")) { blattStand = ""; return; }
  b.replaceChildren(r, el("button.rund.zu", { type: "button", "aria-label": "Schließen", title: "Schließen", onclick: schliesse }, symbol("close")));
  if (!b.open) { b.showModal(); b.style.transformOrigin = `${tipp.x - b.offsetLeft}px ${tipp.y - b.offsetTop}px`; } r.scrollTop = rolle; // wächst aus der Karte, auf die man getippt hat
}
/** Text mit Überschriften → Abschnitte; was davor steht, ist die Kurzfassung */
function abschnitte(t) {
  const aus = [el("div.kurz")]; for (const n of chat.text(t)) { if (n.localName === "h4") aus.push(el("section.abschnitt", {}, el("h3", {}, ...n.childNodes))); else aus.at(-1).append(n); }
  return aus;
}
function blattEintrag(e) {
  const her = [...S.eintraege.values()].flatMap((x) => x.links.filter((l) => l.zu === e.name).map((l) => ({ typ: l.typ, von: x.name }))), wer = aktiv().get(e.name) ?? [], s = S.stufen[e.bewertung], vorbilder = beispiele(e), rest = e.bild ? unbewertet(e) : [];
  const feld = (id, name, wert, ph) => el("label", {}, name, el("input", { id, value: wert ?? "", placeholder: ph, maxLength: 400, autocomplete: "off" })), nimm = () => ({ grund: $("#f-grund").value, gilt_fuer: $("#f-gilt").value, nicht_fuer: $("#f-nicht").value });
  const durch = e.bewertung === "offen" && rest.length > 0; // Bilder am Stück: nach dem Urteil kommt gleich das nächste
  const urteil = async (ev, k) => { const f = nimm(); ev.currentTarget.blur(); if (!(await bewerte(e.name, k, f))) return; blattStand = ""; if (durch) { hinweis(`${e.name}: ${S.stufen[k].name}. Noch ${mehr(rest.length, "Bild", "Bilder")}.`); gehe(rest[0].name); } };
  return { stand: JSON.stringify([e, her, wer, vorbilder.map((x) => [x.name, x.bewertung]), durch && rest.length]), baue: () => {
    const gruppen = {}, zeigen = new Set(vorbilder.map((x) => x.name));
    for (const l of e.links) (gruppen[l.typ === "erwaehnt" ? "erwähnt" : S.verbindungen[l.typ]] ??= []).push(l.zu);
    for (const l of her) if (!zeigen.has(l.von) && !e.links.some((x) => x.zu === l.von)) (gruppen[l.typ === "widerspricht" ? "widerspricht" : "wird benutzt von"] ??= []).push(l.von);
    const angaben = [["Timer", e.timer], ["Gilt für", e.gilt_fuer], ["Nicht für", e.nicht_fuer], ["Lizenz", e.lizenz], ["KI erlaubt", e.ki], ["Beleg", e.beleg]].filter(([, v]) => v), [kurz, ...teile] = abschnitte(e.text);
    return [bild(schau(e), true), el("div.inhalt", {},
      el("header.blattkopf", {}, el("p.art", {}, ARTEN[e.art] ?? e.art, !e.bild && schau(e) !== e && el("span", {}, `Bild: ${schau(e).name}`), wer.length > 0 && el("span.jetzt", {}, koepfe(wer, 26), `${wer.map((x) => x.titel).join(", ")} arbeitet gerade damit`)), el("h2", {}, e.name), kurz),
      el("fieldset.bewerten", {}, el("legend.sr", {}, "Dein Urteil"),
        el("div.stufen", {}, ...Object.entries(S.stufen).map(([k, x]) => el("button", { type: "button", title: x.kurz, "data-b": k, "aria-pressed": String(k === e.bewertung), "data-vorschlag": k === e.bewertung && !e.bestaetigt && k !== "offen" ? "" : null, onclick: (ev) => urteil(ev, k) }, el("i.punkt"), x.name))),
        el("p.unter", {}, !e.bestaetigt && e.bewertung !== "offen" && el("strong", {}, "Vorschlag von Claude, ein Klick bestätigt. "), s.kurz + "."),
        el("details", {}, el("summary", {}, symbol("next"), "Genauer sagen"), el("div.felderreihe", {}, feld("f-gilt", "Gilt für", e.gilt_fuer, "z. B. Licht und Himmel"), feld("f-nicht", "Nicht für", e.nicht_fuer, "z. B. Farbe der Mauern"), feld("f-grund", "Warum", "", "wird beim Klick auf eine Stufe gespeichert"))),
        durch && el("button.pille.weiter", { type: "button", onclick: () => gehe(rest[0].name) }, `Überspringen, noch ${mehr(rest.length, "Bild", "Bilder")}`, symbol("next"))),
      vorbilder.length > 0 && el("section", {}, el("h3", {}, "Beispielbilder"), el("div.vorbilder", {}, ...vorbilder.map((x) => el("button", { type: "button", onclick: () => gehe(x.name) }, bild(x), el("span", {}, x.name), stufe(x))))),
      el("div.blattspalten", { "data-breit": teile.length ? null : "" }, el("div.teile", {}, ...teile),
        el("aside", {}, angaben.length > 0 && el("section", {}, el("h3", {}, "Auf einen Blick"), el("dl.angaben", {}, ...angaben.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v))))),
          Object.keys(gruppen).length > 0 && el("section", {}, el("h3", {}, "Hängt zusammen mit"), el("dl.links", {}, ...Object.entries(gruppen).map(([k, v]) => el("div", {}, el(k === "widerspricht" ? "dt.streit" : "dt", {}, k), el("dd", {}, ...v.map(verweis)))))),
          e.dateien.length > 0 && el("details", {}, el("summary", {}, symbol("next"), mehr(e.dateien.length, "Datei", "Dateien")), el("ul.dateien", {}, ...e.dateien.map((d) => el("li", {}, el("code", {}, d)))))),
      ),
      el("div.pillen", {}, el("button.knopf", { type: "button", onclick: () => frage(`Zu [[${e.name}]]: `) }, "Mit Claude darüber reden"), e.ort && S.projekt.welt && el("button.knopf", { type: "button", onclick: () => { gehe("@" + e.name, "welt"); } }, "In der Welt zeigen")))];
  } };
}
// ---- Aufgaben und Tore
let tipp = { x: innerWidth / 2, y: innerHeight / 2 };
const aufAbnahme = () => [...S.aufgaben.values()].filter((a) => a.stand === "abnahme").sort((a, b) => a.t - b.t);
const torStand = (k) => [...S.aufgaben.values()].find((a) => a.tor === k)?.stand ?? "";
const naechstesTor = () => Object.keys(S.projekt.tore).find((k) => torStand(k) !== "fertig");
const imBereich = (k) => S.sitzungen.filter((s) => S.team.get(s.id)?.rolle === k);
const stand = (a) => el("span.stand", { "data-stand": a.stand }, symbol(STAND_SYMBOL[a.stand]), S.projekt.staende[a.stand]);
const geprueft = (a) => { const l = pruefpunkte(a, sollpunkte(a)); return [l.filter((p) => p.ok).length, l.length]; };
const aufgabenkarte = (a, mitBereich) => ({ k: "a:" + a.name, art: "article.aufgabe", d: [a, mitBereich], baue: (k) => {
  k.dataset.stand = a.stand; const [ja, von] = geprueft(a), w = a.wer && S.sitzungen.find((s) => s.titel.toLowerCase() === a.wer.toLowerCase());
  return [bild(a), el("div", {}, mitBereich && el("small.woher", {}, symbol(BEREICH_SYMBOL[a.bereich]), S.projekt.rollen[a.bereich].name), el("h3", {}, el("button.ganz", { type: "button", onclick: () => oeffne(a.name) }, a.name)), a.fertig_wenn && el("p", {}, `Fertig, wenn ${a.fertig_wenn}`),
    (a.wer || ja > 0) && el("footer", {}, w && gesicht(w.id, 24, { nah: true }), a.wer && el("small", {}, a.wer), ja > 0 && el("small.ok", {}, symbol("check"), `${ja} von ${von}`)))];
} });
/** Aufgaben als Tafel: eine Spalte je Stand, von geplant bis abgenommen */
function tafel(mitBereich) {
  const w = el("div.tafel"), reihe = Object.keys(S.projekt.rollen), sp = WEG.map((s) => { const l = el("div.liste"), n = el("small"), e = el("section.spur", { "data-stand": s }, el("h3", {}, symbol(STAND_SYMBOL[s]), S.projekt.staende[s], n), l); w.append(e); return [s, e, l, n]; });
  return { w, auf(alle) { for (const [s, e, l, n] of sp) { const x = alle.filter((a) => a.stand === s).sort((a, b) => (s === "abnahme" ? a.t - b.t : reihe.indexOf(a.bereich) - reihe.indexOf(b.bereich) || a.name.localeCompare(b.name, "de"))); n.textContent = x.length || ""; e.dataset.leer = String(!x.length); karten(l, x.map((a) => aufgabenkarte(a, mitBereich))); } w.style.setProperty("--spuren", sp.map(([, , l]) => (l.children.length ? `minmax(0, ${Math.min(4, 1 + l.children.length / 3)}fr)` : "minmax(142px, 0.5fr)")).join(" ")); } };
}
/** Prüfpunkte des Bereichs oder Tors, dazu was die Aufgabe selbst nennt. Was niemand angesehen hat, steht als „nicht geprüft“ da. */
const sollpunkte = (a) => (a.tor ? S.projekt.tore[a.tor] : S.projekt.rollen[a.bereich]).punkte;
function pruefpunkte(a, soll) {
  const da = [...(a?.punkte ?? [])], l = soll.map((s) => { const i = da.findIndex((p) => p.text.startsWith(s)); return i < 0 ? { text: s, ok: null } : da.splice(i, 1)[0]; });
  return [...l, ...da];
}
function pruefliste(a, soll) {
  return el("ul.punkte", {}, ...pruefpunkte(a, soll).map((p) => el("li", { "data-ok": String(p.ok) }, symbol(p.ok ? "check" : p.ok === null ? "timer" : "warn"), el("span", {}, p.text, p.ok !== true && el("small", {}, p.ok === null ? "nicht geprüft" : "noch offen")))));
}
function blattAufgabe(a, tor) {
  const t = tor && S.projekt.tore[tor], name = t ? `Tor: ${t.name}` : a.name, ziel = S.eintraege.get("Zielbild"), daneben = a?.bild && ziel?.bild && S.projekt.rollen[a.bereich].gruppe === "Bild und Ton", fertig = a?.stand === "fertig";
  return { name, stand: JSON.stringify([a, tor, ziel?.bild]), baue: () => {
    const feld = el("textarea", { rows: 2, "aria-label": "Was soll anders werden?", placeholder: "Was soll anders werden?", maxLength: 4000, oninput: () => { zurueck.disabled = !feld.value.trim(); } });
    const urteil = async (stand) => {
      const wer = { ...(tor ? { tor } : { name: a.name }), stand, text: feld.value }; document.activeElement?.blur(); if (!(await sende("/api/abnehmen", wer))) return;
      const weiter = !tor && aufAbnahme().find((x) => x.name !== a.name && !x.tor); hinweis(stand === "fertig" ? `„${name}“ ist abgenommen.` : `Die Rückmeldung ist unterwegs${a?.wer ? ` an ${a.wer}` : ""}.`); oeffne(weiter ? weiter.name : ""); // wie bei einer Durchsicht: gleich das Nächste
    };
    const zurueck = el("button.knopf", { type: "button", disabled: true, onclick: () => urteil("aendern") }, "Ändern lassen");
    return [daneben ? el("div.daneben", {}, el("figure", {}, bild(a, true), el("figcaption", {}, "So ist es jetzt")), el("figure", {}, bild(ziel, true), el("figcaption", {}, "Zielbild"))) : a && bild(a, true),
      el("div.inhalt", {}, el("p.art", {}, t ? "Der Weg des Spiels" : S.projekt.rollen[a.bereich].name, a && stand(a), a?.wer && el("span", {}, `von ${a.wer}`)), el("h2", {}, name),
        t ? el("div.regel", {}, el("strong", {}, t.kurz)) : a.fertig_wenn && el("div.regel", {}, el("strong", {}, "Fertig, wenn"), el("p", {}, a.fertig_wenn)), ...(a?.text ? chat.text(a.text) : []),
        el("section", {}, el("h3", {}, fertig ? "Das wurde geprüft" : "Prüfpunkte"), pruefliste(a, t ? t.punkte : sollpunkte(a))),
        el("fieldset.abnehmen", {}, el("legend", {}, "Dein Urteil"), fertig && el("p.unter", {}, a.beleg), a && feld,
          el("div.pillen", {}, !fertig && el("button.knopf.voll", { type: "button", onclick: () => urteil("fertig") }, t ? "Tor öffnen" : "Abnehmen"), a && zurueck, t && !fertig && el("button.knopf", { type: "button", onclick: () => frage(`Prüf, ob wir das Tor „${t.name}“ schon schaffen, Punkt für Punkt, und leg es mir mit einer ehrlichen Einschätzung zur Abnahme vor.`, "claude") }, "Claude prüfen lassen"))))];
  } };
}
function frage(t, an) { if ($("#blatt").open) { $("#blatt").close(); schliesse(); } chat.schreibe(t, an); }

// ---- Rahmen
function leiste() {
  const l = $("#seitenleiste"), zahl = (a) => [...S.eintraege.values()].filter((e) => e.art === a && e.bewertung !== "verworfen").length;
  if (!l.childElementCount) l.append(el("div.marke", {}, el("img", { src: "zeichen.svg", alt: "" }), el("strong", {}, S.projekt.name), el("small", {}, "Studio")),
    el("div.seiten", {}, ...seiten().map(([k, [n, s]]) => el("button", { type: "button", "data-seite": k, onclick: () => { if (k === "wissen") artFilter = filter = ""; if (seite === k && !wahl) zeichne(); else gehe("", k); } }, symbol(s), el("span", {}, n), el("small")))),
    el("div.raeume", {}, el("h2", {}, "Im Wissen"), ...Object.entries(RAEUME).map(([k, [n, s]]) => el("button", { type: "button", "data-raum": k, onclick: () => raum(k) }, symbol(s), el("span", {}, n), el("small")))));
  for (const b of l.querySelectorAll("[data-seite]")) b.setAttribute("aria-current", b.dataset.seite === ({ mitarbeiter: "team", bereich: "bereiche" }[seite] ?? seite) && !(seite === "wissen" && artFilter) ? "page" : "false");
  for (const b of l.querySelectorAll("[data-raum]")) { b.setAttribute("aria-current", seite === "wissen" && artFilter === b.dataset.raum ? "page" : "false"); b.lastChild.textContent = zahl(b.dataset.raum); }
  $('button[data-seite="team"] small', l).textContent = S.sitzungen.filter((s) => s.arbeitet).length || ""; $('button[data-seite="bereiche"] small', l).textContent = aufAbnahme().length || "";
  markiere(l, $('[aria-current="page"]', l));
}
function zeichne() {
  const w = $("#seite"), von = figur?.id === wahl && seite === "mitarbeiter" ? figur : null; figur = null; ansicht?.weg?.(); w.replaceChildren(); w.scrollTop = 0; w.className = seite; document.body.dataset.seite = seite;
  chat.richte(seite === "mitarbeiter" ? wahl : ""); ansicht = SEITE[seite](w); bewege(w, () => ansicht.auf(true)); leiste(); blatt();
  if (von && ansicht.figur) { const c = gesicht(von.id, 120, { nah: false }); c.getContext("2d").drawImage(von.c, 0, 0, c.width, c.height); flug(c, von.von, ansicht.figur); }
}
function weg() {
  const [s = "", n = "", o = ""] = location.hash.slice(1).split("/").map(decodeURIComponent), alt = seite, vorher = wahl;
  seite = Object.hasOwn(SEITE, s) && (s !== "welt" || S.projekt.welt) && (s !== "bereich" || !S.da || Object.hasOwn(S.projekt.rollen, n)) ? s : "start"; wahl = n; offen = o;
  if (!S.da) return;
  if (alt !== seite || !ansicht || (["mitarbeiter", "bereich"].includes(seite) && vorher !== wahl)) zeichne(); else { bewege($("#seite"), () => ansicht.auf()); leiste(); blatt(); }
}

export function starte(c) {
  chat = c; glas(); lupe(); addEventListener("hashchange", weg); addEventListener("pointerdown", (e) => { tipp = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true }); addEventListener("resize", () => S.da && ansicht && leiste());
  const b = $("#blatt"); b.addEventListener("cancel", (e) => { e.preventDefault(); schliesse(); }); b.addEventListener("click", (e) => { if (e.target === b) schliesse(); });
  addEventListener("keydown", (e) => { if (e.key === "/" && !e.target.matches("input,select,textarea")) { e.preventDefault(); if (seite !== "wissen") gehe("", "wissen"); setTimeout(() => $("#suche")?.focus(), 60); } if (e.key === "k" && e.ctrlKey) { e.preventDefault(); $("#feld").focus(); } });
  const f = window.__TAURI__?.window?.getCurrentWindow(); // nur im eigenen Programm
  if (f) { const w = $("#fenster"); w.hidden = false; document.body.classList.add("programm"); w.append(...[["min", "Verkleinern", () => f.minimize()], ["max", "Ganzer Bildschirm", () => f.toggleMaximize()], ["close", "Schließen, läuft neben der Uhr weiter", () => f.close()]].map(([s, n, g]) => el("button", { type: "button", "aria-label": n, title: n, onclick: g }, symbol(s)))); }
  let wissenAlt = ""; const strom = new EventSource("/api/strom");
  strom.onmessage = (m) => {
    const d = JSON.parse(m.data), roh = JSON.stringify(d.eintraege), neu = roh !== wissenAlt; wissenAlt = roh;
    Object.assign(S, d, { eintraege: new Map(d.eintraege.map((e) => [e.name, e])), aufgaben: new Map(d.aufgaben.map((a) => [a.name, a])), da: true });
    document.title = `${S.projekt.name} Studio`; const z = S.eintraege.get("Zielbild")?.bild, t = $("#tapete").style; if (z && !z.endsWith(".mp4")) t.setProperty("--bild", `url("${url(z).replace(/[()']/g, (c) => "%" + c.charCodeAt(0).toString(16))}")`); else t.removeProperty("--bild");
    if (!ansicht) return weg();
    bewege($("#seite"), () => ansicht.auf(neu)); leiste(); blatt(); chat.auf();
  };
  strom.addEventListener("team", (m) => { chat.nimm(JSON.parse(m.data)); ansicht?.male?.(); });
  strom.onerror = () => { S.da = false; ansicht?.auf(); };
}
