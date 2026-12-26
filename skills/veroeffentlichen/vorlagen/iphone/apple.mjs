// Günstige Vorprüfung auf Linux, bevor der Mac startet: Stimmen die Schlüssel, und gibt es die App bei Apple?
//   KENNUNG=de.beispiel.app node apple.mjs     braucht ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APPLE_TEAM_ID
import { createPrivateKey, sign } from "node:crypto";
import { pathToFileURL } from "node:url";

const teil = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
/** Kurzlebiger Ausweis für die Schnittstelle von App Store Connect (ES256) */
export function ausweis(schluessel, keyId, issuerId, jetzt = Math.floor(Date.now() / 1000)) {
  const daten = `${teil({ alg: "ES256", kid: keyId, typ: "JWT" })}.${teil({ iss: issuerId, iat: jetzt, exp: jetzt + 600, aud: "appstoreconnect-v1" })}`;
  return `${daten}.${sign("sha256", Buffer.from(daten), { key: createPrivateKey(schluessel), dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
}

/** Gibt eine Fehlermeldung in Alltagssprache zurück oder null, wenn alles stimmt */
export async function pruefeZugang(umgebung, holen = fetch) {
  const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APPLE_TEAM_ID, KENNUNG } = umgebung;
  const fehlt = Object.entries({ ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APPLE_TEAM_ID, KENNUNG }).filter(([, w]) => !w?.trim()).map(([n]) => n);
  if (fehlt.length) return `Es fehlt: ${fehlt.join(", ")}. Einzutragen unter Settings › Secrets and variables › Actions.`;
  if (KENNUNG === "de.beispiel.app") return "In iphone.yml und project.yml steht noch die Kennung der Vorlage (de.beispiel.app).";
  let token;
  try { token = ausweis(ASC_KEY_P8, ASC_KEY_ID.trim(), ASC_ISSUER_ID.trim()); } catch { return "ASC_KEY_P8 ist kein gültiger Schlüssel. Den ganzen Inhalt der .p8-Datei einfügen, samt der Zeilen BEGIN und END."; }
  const r = await holen(`https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=${encodeURIComponent(KENNUNG)}&fields[apps]=bundleId`, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 401) return "Apple kennt den Schlüssel nicht. Key-ID, Issuer-ID und .p8-Datei gehören nicht zusammen, oder der Schlüssel wurde widerrufen.";
  if (r.status === 403) return "Der Schlüssel hat zu wenig Rechte (Rolle Admin nötig), oder in App Store Connect wartet ein Vertrag auf Zustimmung.";
  if (!r.ok) return `Apple antwortet mit Fehler ${r.status}. Später noch einmal versuchen.`;
  const apps = (await r.json()).data;
  // Der Filter findet auch Kennungen, die nur ähnlich beginnen
  return apps.some((a) => a.attributes.bundleId === KENNUNG) ? null : `In App Store Connect gibt es keine App mit der Kennung ${KENNUNG}. Dort zuerst anlegen.`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fehler = await pruefeZugang(process.env);
  if (fehler) { console.log(`::error::${fehler}`); process.exitCode = 1; } else console.log("Zugang zu Apple stimmt, die App ist angelegt.");
}
