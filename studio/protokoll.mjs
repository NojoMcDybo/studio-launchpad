// Schreibt jedes Gespräch über das Projekt als lesbaren Text mit, egal ob es im Studio, in der Claude-App oder am Handy geführt wurde.
// Claude löscht alte Mitschriften nach einiger Zeit, diese Dateien bleiben. Es wird nur angehängt.
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { menschlich, schwaerze } from "./live.mjs";
import { PROJEKT } from "./projekt.mjs";

export class Protokoll {
  constructor(ordner) { this.ordner = ordner; this.merker = path.join(ordner, ".stand.json"); fs.mkdirSync(ordner, { recursive: true }); try { this.stand = JSON.parse(fs.readFileSync(this.merker, "utf8")); } catch { this.stand = {}; } this.laeuft = false; }
  /** l: [{ sid, titel, f, zuletzt }] */
  async nimm(l) {
    if (this.laeuft) return; this.laeuft = true;
    try {
      let neu = false;
      for (const s of l) {
        const da = (this.stand[s.sid] ??= { ab: 0, datei: `${new Date(s.zuletzt).toISOString().slice(0, 10)} ${s.titel.replace(/[^\p{L}\d ._-]/gu, "").trim().slice(0, 60) || "Gespräch"} ${s.sid.slice(0, 8)}.md` });
        const voll = fs.statSync(s.f).size; if (da.titel !== s.titel) { da.titel = s.titel; neu = true; } if (voll <= da.ab) continue;
        const { text, ab } = await this.lies(s.f, da.ab, voll); if (ab === da.ab) continue;
        const p = path.join(this.ordner, da.datei);
        if (!fs.existsSync(p)) fs.writeFileSync(p, `# ${s.titel}\n\nGespräch mit Claude, automatisch mitgeschrieben. Weitermachen in der Claude-App: \`claude --desktop --resume ${s.sid}\`\n`);
        if (text) fs.appendFileSync(p, text);
        da.ab = ab; da.zuletzt = s.zuletzt; neu = true; this.sichere();
      }
      if (neu) { this.sichere(); this.uebergabe(); }
    } finally { this.laeuft = false; }
  }
  async lies(f, von, bis) {
    const aus = []; let ab = von; const strom = fs.createReadStream(f, { start: von, end: bis - 1 }), roh = [];
    const zeile = (b) => { if (b.length > 3e6) return; const z = b.toString("utf8"); if (!/"type":\s*"(user|assistant|attachment)"/.test(z.slice(0, 4000) + z.slice(-1500))) return; let d; try { d = JSON.parse(z); } catch { return; } for (const m of menschlich(d)) aus.push(`\n**${m.von === "person" ? PROJEKT.person : "Claude"}**, ${new Date(d.timestamp).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}\n\n${schwaerze(m.text).trim()}\n`); };
    for await (const t of strom) { let a = 0, i; while ((i = t.indexOf(10, a)) >= 0) { roh.push(t.subarray(a, i)); const b = Buffer.concat(roh); roh.length = 0; ab += b.length + 1; zeile(b); a = i + 1; } if (a < t.length) roh.push(t.subarray(a)); }
    return { text: aus.join(""), ab };
  }
  sichere() { fs.writeFileSync(this.merker + ".neu", JSON.stringify(this.stand)); fs.renameSync(this.merker + ".neu", this.merker); }
  uebergabe() {
    const l = Object.entries(this.stand).filter(([, s]) => s.zuletzt).sort((a, b) => b[1].zuletzt - a[1].zuletzt);
    fs.writeFileSync(path.join(this.ordner, "UEBERGABE.md"), `# Weitermachen, auch ohne das Studio\n\nAlle Gespräche über ${PROJEKT.name}, neueste zuerst. Jedes ist eine normale Claude-Sitzung.\n\n- **Weiterreden:** den Befehl hinter dem Gespräch ausführen, dann öffnet es sich mit ganzem Verlauf in der Claude-App.\n- **Findet Claude es nicht mehr** (alte Sitzungen werden dort gelöscht): in einer neuen Sitzung sagen „Lies Studio/protokoll/<Datei> und mach da weiter“.\n- **Entscheidungen** stehen in \`Studio/UEBERSICHT.md\`, \`Studio/wissen/\` und \`docs/STAND.md\`.\n\n${l.map(([sid, s]) => `- [${s.titel}](<${s.datei}>), zuletzt ${new Date(s.zuletzt).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}: \`claude --desktop --resume ${sid}\``).join("\n")}\n`);
  }
}
