// Aufträge zwischen den Mitarbeitern:   node Studio/auftrag.mjs                 zeigt das Team
//                                       node Studio/auftrag.mjs "Name" "Text"   gibt weiter („neu: Titel“ legt jemanden an, „neu: technik: Titel“ gleich mit Rolle)
//                                       node Studio/auftrag.mjs warte           nur in der Claude-App, über /studio: endet, sobald ein Auftrag da ist
import { PORT } from "./projekt.mjs";
const [an, text] = process.argv.slice(2), url = `http://127.0.0.1:${PORT}`;
const post = (pfad, d) => fetch(url + "/api/team/" + pfad, { method: "POST", headers: { "Content-Type": "application/json", Origin: url }, body: JSON.stringify(d) });
const fehler = async (r) => (await r.json().catch(() => ({}))).fehler ?? r.status;
if (an === "warte") {
  for (;;) {
    let r, d; try { r = await post("warte", { sid: process.env.CLAUDE_CODE_SESSION_ID }); if (r.ok) d = JSON.parse(await r.text()); } catch { await new Promise((j) => setTimeout(j, 5000)); continue; } // Studio gerade zu: weiter warten
    if (!r.ok) { console.log("Nicht angemeldet: " + (await fehler(r))); process.exitCode = 1; }
    else if (d.abgeloest) console.log("Eine andere Sitzung hat übernommen. Hier nicht weiter warten.");
    else console.log(d.auftraege.map((a) => `--- Auftrag aus dem Studio, ${new Date(a.t).toLocaleTimeString("de")} ---\n${a.text}${a.dateien.map((p) => `\nBild dazu: ${p}`).join("")}`).join("\n\n"));
    break;
  }
} else {
  const r = an ? await post("auftrag", { an, text, von: process.env.STUDIO_WER ?? (process.env.CLAUDE_CODE_SESSION_ID && "Claude Desktop") }) : await fetch(url + "/api/team");
  console.log(!r.ok ? "Nicht zugestellt: " + (await fehler(r)) : an ? `Zugestellt an ${an}.` : (await r.json()).map((w) => `${w.titel}${w.an ? " (arbeitet)" : ""}`).join("\n") || "Noch niemand im Team.");
  process.exitCode = r.ok ? 0 : 1;
}
