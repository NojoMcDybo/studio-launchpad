# Weg: iPhone ohne eigenen Mac

Stand 23.12.2026.

**Vorlage:** [vorlagen/iphone/](../vorlagen/iphone/) · **Kosten:** Apple Developer Program 99 € im Jahr. Mac-Rechner bei GitHub: in öffentlichen Repos kostenlos, in privaten verbrauchen sie das Freikontingent deutlich schneller als Linux ([Preise](https://docs.github.com/en/billing/reference/actions-runner-pricing)).

## Vorlage einrichten
1. Inhalt nach Muster übernehmen: `project.yml`, Ordner `App/` und `Tests/`, `ansichten.txt` in den Ordner `ios/`, `apple.mjs` und `schluessel.ps1` nach `werkzeug/`, `iphone.yml` nach `.github/workflows/`.
2. In `project.yml` Name und Kennung (`de.beispiel.app`) ersetzen, in `iphone.yml` oben dieselben Werte.
3. Eigenes App-Symbol als `App/Assets.xcassets/AppIcon.appiconset/icon.png`, 1024 × 1024, ohne Transparenz.
4. Jede Ansicht, die man sehen soll, bekommt eine Zeile in `ansichten.txt`. Der Ablauf öffnet sie im Simulator und legt Bilder ab. So sieht man bei jeder Änderung alle Ansichten, ohne ein iPhone in die Hand zu nehmen.

Eine vorhandene Web-App lässt sich mit einer Hülle wie Capacitor verpacken. Apple lehnt reine Website-Hüllen ab ([Richtlinie 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)); es braucht etwas, das nur die App kann.

## Handgriffe der Person
1. [Apple Developer Program](https://developer.apple.com/programs/) beitreten. Die Prüfung kann Tage dauern, also früh anfangen.
2. App Store Connect › Apps › neue App mit derselben Kennung anlegen. Verträge annehmen, sonst scheitert jeder Upload.
3. Benutzer und Zugriff › Integrationen › Team-Schlüssel, Rolle **Admin**. Die `.p8`-Datei gibt es nur einmal.
4. Schlüssel eintragen, unter Windows mit dem [Fenster](#schlüssel-eintragen-mit-dem-fenster). Sonst GitHub › Settings › Secrets and variables › Actions: Secrets `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (ganzer Dateiinhalt), Variable `APPLE_TEAM_ID`.
5. TestFlight › interne Testgruppe anlegen und sich selbst eintragen. Ohne Gruppe erscheint die Testversion nirgends.

### Was du davon übernehmen kannst
Biete es an, dann bleibt der Person fast nur ein Klick. Mit ihrem Ja und in ihrem angemeldeten Browser:
- **Kennung, App-Eintrag, Testgruppe** anlegen. Name, Kennung und SKU vorher nennen. In die Testgruppe kommt nur, wen die Person genannt hat.
- **Benutzerzugriff:** Gibt es mehrere Personen im Team, vorher fragen. Bei „Vollzugriff“ sehen alle den Entwurf in App Store Connect.
- **Team-ID:** `gh variable set APPLE_TEAM_ID`. Sie ist kein Geheimnis.

Anmeldung, Verträge und das Anlegen eines Schlüssels bleiben bei der Person.

### Schlüssel eintragen mit dem Fenster
Nur unter Windows. Reife: Entwurf, in einem Projekt erprobt (12/2026).
1. Key-ID und Issuer-ID stehen in App Store Connect unter Benutzer und Zugriff › Integrationen. Beide sind Kennungen und dürfen vorausgefüllt werden. Die `.p8`-Datei ist geheim: nicht suchen, nicht öffnen, nicht lesen.
2. Starte `werkzeug/schluessel.ps1` im Hintergrund mit Projekt, Kennung und beiden Vorgaben. Der Aufruf steht oben in der Datei.
3. Sag der Person: im Fenster „Auswählen“, die genannte Datei nehmen, „Prüfen und eintragen“. **Nichts kopieren und die Datei nicht im Editor öffnen**, eine versehentliche Änderung macht sie unbrauchbar.
4. Das Fenster prüft Schlüssel und App-Eintrag bei Apple und trägt erst dann ein. Der App-Eintrag muss also vorher da sein. Ob alles ankam, zeigt `gh secret list`, das nur Namen nennt.

## Testversion
Marke `testflight-<Nummer>` setzen. Ein günstiger Linux-Rechner prüft zuerst Schlüssel und App-Eintrag, erst dann startet der Mac. Nach dem Upload dauert es 5 bis 30 Minuten, bis die Version in der TestFlight-App liegt. Testversionen laufen nach 90 Tagen ab.

## In den Store
Das löst die Person in App Store Connect aus, mit genau dem Build aus TestFlight. Vorher ausfüllen:
- Name, Untertitel, Beschreibung, Schlüsselwörter, Support- und Datenschutz-Adresse
- Bilder (Quelle: der Ablauf, Größen unten)
- App-Datenschutz: Es zählt, was das Gerät verlässt. Muss zu `PrivacyInfo.xcprivacy` passen
- Altersfreigabe, Verschlüsselungsfrage, Händlerstatus für die EU ([Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/)): Wer als Händler gilt, dessen Anschrift, Telefon und E-Mail stehen öffentlich im Store
- Hinweise für die Prüfer: was die App tut, Testzugang, falls es eine Anmeldung gibt, und was nur die App kann

Bei „Version freigeben“ **manuell** wählen, dann liegt der letzte Klick bei der Person.

## Zurück
Eine veröffentlichte Version lässt sich nicht zurückziehen, nur ersetzen: den letzten guten Stand als neue, höhere Version bauen und eine beschleunigte Prüfung beantragen. Schrittweise Veröffentlichung über 7 Tage einschalten, dann lässt sich ein Fehler anhalten, bevor ihn alle haben. Im Notfall die App vorübergehend aus dem Verkauf nehmen.

## Regeln mit Termin
- **Ab April 2027** müssen Uploads mit dem iOS-27-SDK gebaut sein ([Apple](https://developer.apple.com/news/?id=k1mtkt1k)). Die Vorlage nutzt deshalb schon den GitHub-Rechner `xcode-27`; `macos-26` hat nur Xcode 26.
- **Ab April 2027** sind Bilder fürs iPhone Duo Pflicht, wenn die App mit dem iOS-27.1-SDK oder neuer gebaut ist: 1398 × 2034 außen und 2007 × 2853 innen ([Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)).
- Große iPhones: 1320 × 2868 oder 1290 × 2796.

## Stolpersteine
- **Formular „Neue App“ im Browser:** Escape schließt es ganz, und direkt gesetzte Auswahlfelder springen zurück. Feld anklicken, Namen tippen, Enter.
- **„Maximum number of certificates“:** Wer beim Archivieren signiert, legt bei jedem Lauf ein neues Entwicklerzertifikat an, und nach etwa zehn Läufen ist Schluss. Die Vorlage archiviert ohne Signatur und signiert erst beim Export mit Apples Cloud-Zertifikat. Bei eigenen Abläufen alte Entwicklerzertifikate aufräumen, nie die Distribution-Zertifikate.
- **App-Gruppen, Push und Health** müssen in der Kennung bei Apple einmal von Hand eingeschaltet werden.
- **Kein Mac frei:** GitHub hat zu Stoßzeiten zu wenige. Den Lauf später neu starten, nicht am Code suchen.
- **Neue Sprache im Store** geht nur zusammen mit einer neuen Version.
- **Liquid Glass** gibt es echt nur in nativen Ansichten.
