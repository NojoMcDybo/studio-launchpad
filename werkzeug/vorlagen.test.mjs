// Prüft die kleinen Helfer aus den Veröffentlichungsvorlagen. Start: node --test "werkzeug/*.test.mjs"
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, verify } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { ausweis, pruefeZugang } from "../skills/veroeffentlichen/vorlagen/iphone/apple.mjs";

const vorlage = (d) => fileURLToPath(new URL(`../skills/veroeffentlichen/vorlagen/${d}`, import.meta.url));
const ordner = [];
const neuerOrdner = () => { const o = mkdtempSync(join(tmpdir(), "launchpad-")); ordner.push(o); return o; };
after(() => ordner.forEach((o) => rmSync(o, { recursive: true, force: true })));
const starte = (skript, a, env = {}) => { const r = spawnSync(process.execPath, [vorlage(skript), ...a], { encoding: "utf8", env: { ...process.env, ...env } }); return { code: r.status, text: r.stdout + r.stderr }; };

test("Pflichtangaben: eingesetzt, entschärft, Zeilen getrennt", () => {
  const o = neuerOrdner();
  writeFileSync(join(o, "impressum.html"), readFileSync(vorlage("website/impressum.html")));
  const r = starte("website/pflichtangaben.mjs", [o, "--pflicht"], { IMPRESSUM_NAME: "A & <b>B</b>", IMPRESSUM_ANSCHRIFT: "Musterweg 1, 12345 Musterstadt", IMPRESSUM_EMAIL: "a@example.org" });
  const t = readFileSync(join(o, "impressum.html"), "utf8");
  assert.equal(r.code, 0, r.text);
  assert.ok(!t.includes("{{") && !t.includes("<b>B") && t.includes("Musterweg 1<br>12345 Musterstadt"));
});
test("Pflichtangaben: fehlende Angabe bricht nur mit --pflicht ab", () => {
  const o = neuerOrdner(), leer = { IMPRESSUM_NAME: "A", IMPRESSUM_ANSCHRIFT: "", IMPRESSUM_EMAIL: " " };
  writeFileSync(join(o, "impressum.html"), readFileSync(vorlage("website/impressum.html")));
  assert.equal(starte("website/pflichtangaben.mjs", [o], leer).code, 0);
  const r = starte("website/pflichtangaben.mjs", [o, "--pflicht"], leer);
  assert.equal(r.code, 1);
  assert.match(r.text, /IMPRESSUM_ANSCHRIFT, IMPRESSUM_EMAIL|IMPRESSUM_EMAIL, IMPRESSUM_ANSCHRIFT/);
});

test("Entwurf: latest.json passt zu Installer, Marke und Signatur", () => {
  const o = neuerOrdner(), ziel = join(o, "entwurf"), env = { GITHUB_REPOSITORY: "wer/was", GITHUB_REF_NAME: "v1.2.3" };
  assert.notEqual(starte("windows/entwurf.mjs", [o, ziel], env).code, 0); // ohne Installer kein Entwurf
  writeFileSync(join(o, "Mein Programm_1.2.3_x64-setup.exe"), "inhalt");
  assert.match(starte("windows/entwurf.mjs", [o, ziel], env).text, /Keine Update-Signatur/);
  assert.ok(!existsSync(join(ziel, "dateien", "latest.json")));
  writeFileSync(join(o, "Mein Programm_1.2.3_x64-setup.exe.sig"), "signatur\n");
  assert.equal(starte("windows/entwurf.mjs", [o, ziel], env).code, 0);
  const l = JSON.parse(readFileSync(join(ziel, "dateien", "latest.json"), "utf8"));
  assert.equal(l.version, "1.2.3");
  assert.deepEqual(l.platforms["windows-x86_64"], { signature: "signatur", url: "https://github.com/wer/was/releases/download/v1.2.3/Mein.Programm_1.2.3_x64-setup.exe" });
  assert.ok(existsSync(join(ziel, "dateien", "Mein.Programm_1.2.3_x64-setup.exe")));
  assert.ok(readFileSync(join(ziel, "text.md"), "utf8").includes(createHash("sha256").update("inhalt").digest("hex")));
});

const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const p8 = privateKey.export({ type: "pkcs8", format: "pem" });
test("Apple-Ausweis ist richtig unterschrieben", () => {
  const [kopf, daten, unterschrift] = ausweis(p8, "KEY1", "ISS1", 1000).split(".");
  assert.deepEqual(JSON.parse(Buffer.from(daten, "base64url")), { iss: "ISS1", iat: 1000, exp: 1600, aud: "appstoreconnect-v1" });
  assert.ok(verify("sha256", Buffer.from(`${kopf}.${daten}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(unterschrift, "base64url")));
});
test("Apple-Zugang: jede Störung bekommt eine verständliche Meldung", async () => {
  const env = { ASC_KEY_ID: "K", ASC_ISSUER_ID: "I", ASC_KEY_P8: p8, APPLE_TEAM_ID: "T", KENNUNG: "de.test.app" };
  const antwort = (status, apps = []) => async () => ({ status, ok: status === 200, json: async () => ({ data: apps.map((bundleId) => ({ attributes: { bundleId } })) }) });
  assert.match(await pruefeZugang({ ...env, APPLE_TEAM_ID: "" }), /Es fehlt: APPLE_TEAM_ID/);
  assert.match(await pruefeZugang({ ...env, KENNUNG: "de.beispiel.app" }), /Kennung der Vorlage/);
  assert.match(await pruefeZugang({ ...env, ASC_KEY_P8: "quatsch" }), /kein gültiger Schlüssel/);
  assert.match(await pruefeZugang(env, antwort(401)), /kennt den Schlüssel nicht/);
  assert.match(await pruefeZugang(env, antwort(403)), /Vertrag/);
  assert.match(await pruefeZugang(env, antwort(200, ["de.test.app.widget"])), /keine App mit der Kennung/);
  assert.equal(await pruefeZugang(env, antwort(200, ["de.test.app"])), null);
});
