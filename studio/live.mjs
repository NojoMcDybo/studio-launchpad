// Liest die Mitschriften von Claude Code mit, nur lesend. Einziger Ort, der ihr Format kennt (es ist nicht offiziell festgelegt).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PROJEKT } from "./projekt.mjs";

const PROJEKTE = path.join(os.homedir(), ".claude", "projects");
const ANFANG = 24e6; // so viel vom Ende einer alten Mitschrift wird beim Start gelesen
const ALT = 36 * 3600e3;
const BILDER = 40;

export const schwaerze = (s) => String(s)
  .replace(/(https?:\/\/[^\s"'?]+)\?[^\s"']*/g, "$1")
  .replace(/\b(sk-|ghp_|gho_|github_pat_|xox[abp]-|AKIA|ASIA|eyJ)[\w.\-]{8,}/g, "•••")
  .replace(/((?:key|token|secret|passwor[dt]|authorization)["']?\s*[:=]\s*["']?|--?(?:api-?key|token|secret|passwor[dt])\s+["']?|\bbearer\s+)(?:(?:bearer|basic)\s+)?[^\s"']{6,}/gi, "$1•••");
const kurz = (s, n = 110) => { s = schwaerze(s ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const datei = (p) => String(p ?? "").split(/[\\/]/).pop();

const EIGEN = Object.entries(PROJEKT.erkenne).flatMap(([art, m]) => { try { return [[art, new RegExp(m, "i")]]; } catch { return []; } });
/** Werkzeugaufruf in einen lesbaren Satz und eine Art übersetzen. */
export function beschreibe(name, i = {}) {
  const mcp = /^mcp__(.+?)__(.+)$/.exec(name);
  if (name === "Bash" || name === "PowerShell") {
    const c = String(i.command ?? "");
    const art = EIGEN.find(([, m]) => m.test(c))?.[0] ?? (/blender(\.exe)?["']?\s+(-|["'])/i.test(c) ? "blender" : /UnrealEditor|UnrealBuildTool|RunUAT/i.test(c) ? "unreal" : /\bgodot[\w.-]*(\.exe)?["']?\s/i.test(c) ? "godot" : "befehl");
    return [art, i.description ? kurz(i.description) : "Befehl: " + kurz(c, 70)];
  }
  if (name === "Read") return [/\.(png|jpe?g|webp|gif)$/i.test(i.file_path ?? "") ? "bild" : "quelle", (/\.(png|jpe?g|webp|gif)$/i.test(i.file_path ?? "") ? "Sieht an: " : "Liest: ") + kurz(datei(i.file_path))];
  if (name === "Write" || name === "Edit" || name === "NotebookEdit") return ["schreiben", (name === "Write" ? "Schreibt: " : "Ändert: ") + kurz(datei(i.file_path ?? i.notebook_path))];
  if (name === "Grep" || name === "Glob") return ["quelle", "Sucht im Projekt: " + kurz(i.pattern, 60)];
  if (name === "WebSearch") return ["netz", "Sucht im Netz: " + kurz(i.query, 90)];
  if (name === "WebFetch") return ["netz", "Liest Seite: " + kurz(i.url, 90)];
  if (name === "Agent" || name === "Task") return ["agent", "Schickt Mitarbeiter los: " + kurz(i.description, 80)];
  if (name === "Skill") return ["befehl", "Nutzt Ablauf: " + kurz(i.skill, 60)];
  if (mcp) {
    const [, server, tool] = mcp, p = i.params ?? i;
    if (/^(ccd_|terminal)/.test(server)) return null; // Verwaltung der App
    if (/unreal/i.test(server)) return ["unreal", "Unreal: " + kurz(tool.replaceAll("_", " "), 60)];
    if (/godot/i.test(server)) return ["godot", "Godot: " + kurz(tool.replaceAll("_", " "), 60)];
    if (/blender/i.test(server)) return ["blender", "Blender: " + tool.replaceAll("_", " ")];
    if (/^(generate|estimate|upscale|remove_background|outpaint|reframe|scene_builder|jobs_wait|media_|balance|models_explore|show_generation|motion_control)/.test(tool)) return ["higgsfield", "Higgsfield: " + tool.replaceAll("_", " ") + (p.model ? `, ${kurz(p.model, 30)}` : "") + (p.prompt ? `, „${kurz(p.prompt, 70)}“` : "")];
    if (/browser|chrome/i.test(server)) return ["netz", "Browser: " + ({ browser_batch: "prüft eine Seite", preview_start: "öffnet Vorschau", preview_stop: "schließt Vorschau", computer: "bedient die Seite", javascript_tool: "misst auf der Seite", resize_window: "ändert die Größe", navigate: "öffnet" }[tool] ?? tool.replaceAll("_", " ")) + (i.url ? " " + kurz(i.url, 60) : "")];
    return ["befehl", kurz(tool.replaceAll("_", " "))];
  }
  if (name === "SendUserFile") return ["bild", "Zeigt dir: " + kurz((i.files ?? []).map(datei).join(", "), 80)];
  return ["ToolSearch", "TaskStop", "SubagentHandback"].includes(name) ? null : ["befehl", name];
}

/** Was Menschen und Claude in einer Zeile der Mitschrift gesagt haben: [{ von, text, fertig }] */
export function menschlich(d) {
  const i = d.message?.content, sauber = (t) => t.replace(/<system-reminder[^>]*>[\s\S]*?<\/system-reminder[^>]*>/g, "").trim();
  if (d.isSidechain && !d.agentId) return [];
  if (d.type === "attachment") { const a = d.attachment; return a?.type === "queued_command" && a.origin?.kind === "human" ? [{ von: "person", text: typeof a.prompt === "string" ? a.prompt : (a.prompt ?? []).filter((b) => b?.type === "text").map((b) => b.text).join("\n") }] : []; }
  if (d.type === "user" && !d.isMeta) { const t = sauber(typeof i === "string" ? i : (i ?? []).filter((b) => b?.type === "text").map((b) => b.text).join("\n")); return t && !/^(<|\[(Request|Image|SYSTEM)|This session is being continued)/.test(t) ? [{ von: "person", text: t }] : []; }
  return d.type === "assistant" && Array.isArray(i) ? i.filter((b) => b?.type === "text" && b.text.trim()).map((b) => ({ von: "claude", text: b.text, fertig: d.message.stop_reason === "end_turn" })) : [];
}

const texte = (v, aus = []) => { if (typeof v === "string") aus.push(v); else if (v && typeof v === "object") for (const x of Object.values(v)) texte(x, aus); return aus; };

export class Live {
  /** @param eintraege liefert die aktuelle Map der Einträge, melde wird bei jeder Änderung gerufen */
  constructor(spiel, eintraege, melde, behalte = () => false) { // behalte(id): auch alte Sitzungen weiter zeigen
    this.spiel = spiel.replaceAll("\\", "/").toLowerCase();
    this.bash = this.spiel.replace(/^([a-z]):/, "/$1"); // so schreibt es die Git-Bash unter Windows
    const kennung = (p) => p.replace(/[^\w]/g, "-"); // „C:\Spiele\Mond“ heißt dort „C--Spiele-Mond“
    this.ordner = kennung(spiel); this.oben = PROJEKT.oberordner ? kennung(path.dirname(spiel)) : null;
    Object.assign(this, { eintraege, melde, behalte, sitzungen: new Map(), bilder: new Map(), liest: false });
  }

  start() {
    this.suche(); this.lies();
    this.uhren = [setInterval(() => this.suche(), 5000), setInterval(() => this.lies(), 600)];
  }

  suche() {
    const neu = (f, eltern) => {
      if (this.sitzungen.has(f)) return;
      let st; try { st = fs.statSync(f); } catch { return; }
      if (Date.now() - st.mtimeMs > ALT && !this.behalte(path.basename(f, ".jsonl"))) return;
      const ab = Math.max(0, st.size - ANFANG);
      let titel = ""; if (!eltern) try { titel = kurz(JSON.parse(fs.readFileSync(path.join(f.slice(0, -6), "custom-title.json"), "utf8")).customTitle, 60); } catch {}
      else try { titel = kurz(JSON.parse(fs.readFileSync(f.replace(/\.jsonl$/, ".meta.json"), "utf8")).description, 60); } catch {}
      this.sitzungen.set(f, { f, eigen: !!titel, id: path.basename(f, ".jsonl"), eltern, ab, rest: Buffer.alloc(0), angeschnitten: ab > 0, titel, cwd: "", plan: [], reden: [], dran: false, intro: "", sagt: "", ereignisse: new Map(), zuletzt: st.mtimeMs });
    };
    let dirs = []; try { dirs = fs.readdirSync(PROJEKTE); } catch { return; }
    for (const d of dirs) if (d === this.oben || d === this.ordner || d.startsWith(this.ordner + "-")) {
      const p = path.join(PROJEKTE, d);
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        if (e.name.endsWith(".jsonl")) neu(path.join(p, e.name));
        else if (e.isDirectory()) { const s = path.join(p, e.name, "subagents"); if (fs.existsSync(s)) for (const a of fs.readdirSync(s)) if (a.endsWith(".jsonl")) neu(path.join(s, a), e.name); }
      }
    }
  }

  async lies() {
    if (this.liest) return;
    this.liest = true;
    let anders = false;
    try {
      for (const s of this.sitzungen.values()) {
        let st; try { st = await fs.promises.stat(s.f); } catch { continue; }
        if (st.size < s.ab) { s.ab = 0; s.rest = Buffer.alloc(0); }
        if (st.size === s.ab) continue;
        const h = await fs.promises.open(s.f, "r");
        try {
          const b = Buffer.alloc(st.size - s.ab), { bytesRead } = await h.read(b, 0, b.length, s.ab);
          s.ab += bytesRead;
          const alles = Buffer.concat([s.rest, b.subarray(0, bytesRead)]), ende = alles.lastIndexOf(10);
          s.rest = Buffer.from(alles.subarray(ende + 1));
          const zeilen = alles.subarray(0, ende + 1).toString("utf8").split("\n");
          if (s.angeschnitten) { zeilen.shift(); s.angeschnitten = false; }
          for (const z of zeilen) if (z) this.zeile(s, z);
        } finally { await h.close(); }
        s.zuletzt = st.mtimeMs; anders = true;
      }
    } finally { this.liest = false; }
    if (anders) this.melde();
  }

  zeile(s, z) {
    if (z.startsWith('{"type":"api-')) return;
    let d; try { d = JSON.parse(z); } catch { return; }
    if (d.type === "custom-title") { s.titel = kurz(d.customTitle, 60); s.eigen = true; } // selbst vergebener Name gewinnt
    if (d.type === "ai-title" && !s.eigen) s.titel = kurz(d.aiTitle, 60);
    if (d.cwd) s.cwd = d.cwd;
    const inhalt = d.message?.content;
    for (const m of menschlich(d)) { this.sprich(s, m.von, m.text, d.timestamp); s.dran = !!m.fertig; if (m.von === "claude") s.sagt = kurz(m.text, 260); }
    if (!Array.isArray(inhalt) || (d.type !== "assistant" && d.type !== "user")) return;
    for (const b of inhalt) {
      if (b?.type === "tool_use") this.aufruf(s, b, d.timestamp);
      else if (b?.type === "tool_result") this.ergebnis(s, b, d.timestamp);
    }
  }

  sprich(s, von, text, t) { s.reden.push({ von, t, text: schwaerze(text).trim().slice(0, 12000) }); s.nr = (s.nr ?? 0) + 1; if (s.reden.length > 160) s.reden.shift(); }
  nach(id) { for (const s of this.sitzungen.values()) if (s.id === id) return s; }
  /** Gespräch und Schritte in zeitlicher Folge */
  gespraech(id) { const s = this.nach(id); return s ? [...s.reden, ...[...s.ereignisse.values()].map((e) => ({ von: "tut", id: e.id, art: e.art, t: e.t, text: e.titel, stand: e.stand, dauer: e.dauer, fehler: e.fehler, bild: this.bilder.has(e.id) ? e.bild : undefined }))].sort((a, b) => Date.parse(a.t) - Date.parse(b.t)) : []; }

  aufruf(s, b, t) {
    if (s.ereignisse.has(b.id)) return;
    if (/__update_plan$|^TodoWrite$/.test(b.name)) {
      const liste = b.input?.items ?? b.input?.todos ?? [];
      s.plan = liste.map((p) => ({ text: kurz(p.content, 120), stand: p.status })); s.intro = kurz(b.input?.intro, 200);
      return;
    }
    const was = beschreibe(b.name, b.input);
    if (!was) return;
    const roh = texte(b.input).join("\n").replaceAll("\\", "/").toLowerCase();
    const treffer = [];
    for (const e of this.eintraege().values()) if ([...e.dateien, `Studio/wissen/${e.name}.md`].some((p) => { p = p.toLowerCase(); return roh.includes(p.endsWith("/") ? p : p.split("/").pop()); })) treffer.push(e.name);
    s.ereignisse.set(b.id, { id: b.id, t, art: was[0], titel: was[1], stand: "läuft", eintraege: treffer.slice(0, 6), spiel: roh.includes(this.spiel) || roh.includes(this.bash) });
    if (s.ereignisse.size > 300) s.ereignisse.delete(s.ereignisse.keys().next().value);
  }

  ergebnis(s, b, t) {
    const e = s.ereignisse.get(b.tool_use_id);
    if (!e) return;
    e.stand = b.is_error ? "fehler" : "fertig"; s.nr = (s.nr ?? 0) + 1; // das Gespräch zeigt den Schritt als erledigt
    e.dauer = Math.max(0, Date.parse(t) - Date.parse(e.t)) || 0;
    if (b.is_error) e.fehler = kurz(texte(b.content).join(" "), 180);
    const bild = Array.isArray(b.content) && b.content.find((x) => x?.type === "image" && x.source?.type === "base64" && /^image\/(png|jpeg|webp|gif)$/.test(x.source.media_type));
    if (bild) {
      this.bilder.set(e.id, { typ: bild.source.media_type, daten: Buffer.from(bild.source.data, "base64") });
      e.bild = `/bild/${e.id}`;
      if (this.bilder.size > BILDER) this.bilder.delete(this.bilder.keys().next().value);
    }
  }

  stand() {
    const jetzt = Date.now(), aus = [];
    for (const s of this.sitzungen.values()) {
      const ev = [...s.ereignisse.values()];
      const wo = s.cwd.replaceAll("\\", "/").toLowerCase(), passt = wo === this.spiel || wo.startsWith(this.spiel + "/") || ev.slice(-40).filter((e) => e.spiel).length >= 3;
      if (!passt || !(ev.length || s.reden.length)) continue;
      const laeuft = ev.findLast((e) => e.stand === "läuft" && jetzt - Date.parse(e.t) < 3600e3), still = jetzt - s.zuletzt;
      aus.push({ id: s.id, eltern: s.eltern, titel: s.titel || (s.eltern ? "Mitarbeiter" : "Sitzung"), arbeitet: (still < 90e3 && !(s.dran && still > 8e3)) || (!!laeuft && still < 1200e3), zuletzt: s.zuletzt, plan: s.plan, intro: s.intro, sagt: s.sagt, nr: (s.nr ?? 0) + s.ereignisse.size, f: s.f, dran: s.dran && !laeuft,
        ereignisse: ev.slice(-40).reverse().map(({ spiel, ...e }) => ({ ...e, bild: this.bilder.has(e.id) ? e.bild : undefined })) });
    }
    return aus.sort((a, b) => b.arbeitet - a.arbeitet || !!a.eltern - !!b.eltern || b.zuletzt - a.zuletzt).slice(0, 40);
  }
}
