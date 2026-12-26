// Findet das Studio Launchpad auf diesem PC. Dort liegt das Programm des Studios, in diesem Ordner liegen nur die Daten des Projekts.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const lies = (p) => { try { return fs.readFileSync(p, "utf8").trim(); } catch { return ""; } }, json = (p) => { try { return JSON.parse(lies(p)); } catch { return {}; } };
const plugins = path.join(process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), ".claude"), "plugins");
const installiert = Object.entries(json(path.join(plugins, "installed_plugins.json")).plugins ?? {}).filter(([k]) => k.startsWith("studio-launchpad@"));
const quellen = json(path.join(plugins, "known_marketplaces.json"));
const orte = [process.env.STUDIO_LAUNCHPAD, ...installiert.flatMap(([k, l]) => [...l.map((x) => x.installPath), quellen[k.split("@")[1]]?.installLocation]), lies(path.join(import.meta.dirname, ".launchpad"))];
const ort = orte.find((o) => o && fs.existsSync(path.join(o, "studio", "server.mjs")));
if (!ort) { console.error("Das Studio Launchpad wurde nicht gefunden. Installiere es in Claude Code, dann startet das Studio wieder:\n  claude plugin install studio-launchpad --marketplace NojoMcDybo/studio-launchpad"); process.exit(1); }

process.env.STUDIO_PROJEKT = path.resolve(import.meta.dirname, "..");
export const lade = (datei) => import(pathToFileURL(path.join(ort, "studio", datei)).href);
