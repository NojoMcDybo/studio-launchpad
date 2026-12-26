// Für welches Projekt arbeitet das Studio? Das Programm liegt hier im Launchpad, die Daten liegen im Projekt unter Studio/.
import fs from "node:fs";
import path from "node:path";

export const PROGRAMM = import.meta.dirname, LAUNCHPAD = path.resolve(PROGRAMM, "..");
export const SPIEL = path.resolve(process.env.STUDIO_PROJEKT ?? process.cwd()), STUDIO = path.join(SPIEL, "Studio");

/** Sucht die Projektdatei von Unreal oder Godot im Ordner und eine Ebene darunter: { name, version, ordner } */
export function engine(ordner) {
  const unter = (() => { try { return fs.readdirSync(ordner, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name); } catch { return []; } })();
  const treffer = [];
  for (const o of ["", ...unter]) {
    let l; try { l = fs.readdirSync(path.join(ordner, o)); } catch { continue; }
    const u = l.find((f) => f.toLowerCase().endsWith(".uproject")), lies = (f) => { try { return fs.readFileSync(path.join(ordner, o, f), "utf8"); } catch { return ""; } };
    if (u) treffer.push({ name: "Unreal Engine", version: /"EngineAssociation"\s*:\s*"(\d[\d.]*)"/.exec(lies(u))?.[1] ?? "", ordner: o });
    else if (l.includes("project.godot")) treffer.push({ name: "Godot", version: /config\/features\s*=\s*PackedStringArray\([^)]*?"(\d+\.\d+)/.exec(lies("project.godot"))?.[1] ?? "", ordner: o });
  }
  return treffer;
}
export const engineText = (l) => l.map((e) => `${e.name}${e.version ? " " + e.version : ""}${e.ordner ? ` (Ordner ${e.ordner})` : ""}`).join(", ");

const datei = path.join(STUDIO, "studio.json");
let roh = {}; if (fs.existsSync(datei)) try { roh = JSON.parse(fs.readFileSync(datei, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`Studio/studio.json ist nicht lesbar: ${e.message}`); }
const wort = (v, sonst, n = 60) => (typeof v === "string" && v.trim() ? v.replace(/\s+/g, " ").trim().slice(0, n) : sonst);
export const PROJEKT = {
  name: wort(roh.name, path.basename(SPIEL)), person: wort(roh.person, "Projektleitung", 40), engine: wort(roh.engine, engineText(engine(SPIEL)), 200),
  naben: Array.isArray(roh.naben) ? roh.naben.filter((n) => typeof n === "string") : [], // Einträge, um die sich das Netz ordnet
  oberordner: roh.oberordner === true, // auch Sitzungen mitlesen, die im Ordner darüber gestartet wurden
  erkenne: roh.erkenne && typeof roh.erkenne === "object" ? roh.erkenne : {}, // eigene Skripte einem Programm zuordnen, z. B. { "blender": "Tools/castle" }
  port: Number.isInteger(roh.port) && roh.port > 1023 && roh.port < 65536 ? roh.port : 1460,
};
export const PORT = Number(process.env.STUDIO_PORT ?? PROJEKT.port);
/** Hat wirklich die Person bewertet? „Claude (Vorschlag)“ zählt nie, auch wenn jemand Claude heißt. */
export const istPerson = (v = "") => v.startsWith(PROJEKT.person) && !/^[\p{L}\d]/u.test(v.slice(PROJEKT.person.length)) && !/Vorschlag/i.test(v);
