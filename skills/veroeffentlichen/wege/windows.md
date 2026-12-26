# Weg: Windows-Programm

Stand 23.12.2026.

**Vorlage:** [vorlagen/windows/](../vorlagen/windows/) für Tauri-Apps · **Kosten:** 0 € ohne Signatur. Mit Signatur siehe unten.

## Vorlage einrichten
1. `windows.yml` nach `.github/workflows/`, Programmname oben eintragen. `entwurf.mjs` und [pruefe.mjs](../../pruefen/pruefe.mjs) nach `werkzeug/`.
2. Die Einstellungen aus `updater.json` in `src-tauri/tauri.conf.json` übernehmen, wenn sich das Programm selbst aktualisieren soll.
3. Mindestens ein Test in `npm test` oder `cargo test`, sonst prüft der Ablauf nichts.

Bei jeder Änderung laufen die Tests. Eine Marke `v1.2.3`, passend zur Version in `tauri.conf.json`, baut den Installer und legt ihn als **Entwurf** ab. Entwürfe sieht nur, wer Zugriff auf das Repo hat, und installierte Programme bemerken sie nicht.

## Handgriffe der Person
- Für Selbst-Updates: Schlüsselpaar erzeugen (`npx tauri signer generate`), den privaten Teil als Secret `TAURI_SIGNING_PRIVATE_KEY` eintragen und **an einem zweiten Ort sichern**. Geht er verloren, bekommen installierte Programme nie wieder ein Update.
- Testversion: Entwurf unter Releases öffnen, Installer laden, auf einem zweiten Rechner oder Benutzerkonto ausprobieren. Auch das Update von der vorigen Version testen.
- Freigabe: im Entwurf auf „Publish release“ klicken oder ein ausdrückliches Ja geben.

## Zurück
Den schlechten Release wieder zum Entwurf machen. Dann zeigt „neueste Version“ von selbst auf die vorige, und niemand bekommt die schlechte neu. Wer sie schon hat, braucht eine neue, höhere Version mit dem alten Stand, denn Programme gehen nicht von selbst zurück.

## Die Windows-Warnung
Ohne Signatur zeigt Windows beim Installieren „Der Computer wurde durch Windows geschützt“, und die Intelligente App-Steuerung kann das Programm ganz blockieren. Möglichkeiten für Privatpersonen in Deutschland ([Microsoft](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)):

| Weg | Kosten | Ergebnis |
|---|---|---|
| Nicht signieren | 0 € | Warnung bleibt. Für Freunde in Ordnung, wenn man es dazusagt |
| Microsoft Store als MSIX-Paket | Registrierung für Einzelpersonen kostenlos | Keine Warnung, Microsoft signiert. Eigene Prüfung, anderes Paketformat als die Vorlage |
| [SignPath Foundation](https://signpath.org) | 0 € | Nur für Open Source mit anerkannter Lizenz, gepflegt und schon veröffentlicht. Bewerbung ohne Garantie, Vertrauen wächst mit der Zeit |
| OV-Zertifikat | etwa 150 bis 300 $ im Jahr | Anfangs noch Warnungen, bis genug Menschen es geladen haben |
| Azure Artifact Signing | etwa 10 $ im Monat | Für Einzelpersonen nur in den USA und Kanada, in der EU nur für Organisationen |

Ein arbeitendes Beispiel mit SignPath, bei dem erst das Programm und dann der Installer signiert wird, steht im öffentlichen Repo [notch](https://github.com/NojoMcDybo/notch/blob/master/.github/workflows/release.yml).

## Stolpersteine
- **Version nur an einer Stelle erhöht:** Die Marke muss zu `tauri.conf.json` passen, der Ablauf bricht sonst ab.
- **Nach dem Signieren muss die Update-Signatur neu entstehen**, sonst lehnt das installierte Programm das Update ab.
- **Privater Code, öffentlicher Download:** Aus einem privaten Repo kann niemand laden, auch das Selbst-Update nicht. Ein zweites, öffentliches Repo nur für die Installer löst das.
- **Installer aus einer Claude-Sitzung heraus starten** kann im App-Container landen statt auf dem echten System. Die Person startet ihn selbst im Explorer.
- **Virenscanner schlagen bei neuen, unbekannten Programmen an.** Prüfsumme (SHA-256) neben den Download schreiben.
