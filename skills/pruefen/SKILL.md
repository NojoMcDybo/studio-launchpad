---
name: pruefen
description: Lässt ein Projekt unabhängig auf Sicherheit und Recht (Deutschland und EU) prüfen, mit festem Prüfskript und zwei Prüfern, die nur lesen dürfen. Nutzen vor jeder ersten Veröffentlichung, vor dem ersten Hochladen in ein öffentliches Repo und bei Fragen wie "ist das sicher?", "darf ich das so veröffentlichen?", "brauche ich ein Impressum?", "sind da Passwörter drin?", "passt die Lizenz?". Nicht für die Fehlersuche im Code und keine Rechtsberatung.
---

# Prüfen

**Ziel:** Probleme finden, bevor es andere tun. **Grundsatz:** Wer gebaut hat, prüft nicht.

## Ablauf
1. **Prüfskript** laufen lassen. Es liest nur und findet, was ein Sprachmodell leicht übersieht:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/skills/pruefen/pruefe.mjs" <projektordner>
   ```

   Es sucht Zugangsdaten in Dateien und im Git-Verlauf (mit Gitleaks, falls vorhanden), bekannte Lücken in fremden Bausteinen, unpassende Lizenzen, fehlende Pflichtseiten, Abrufe fremder Server und persönliche Angaben. Fundstellen von Schlüsseln erscheinen gekürzt.
2. **Zwei Prüfer** gleichzeitig starten: `studio-launchpad:sicherheit` und `studio-launchpad:recht`. Jeder bekommt nur:
   - den Pfad zum Projekt,
   - Zweck, Zielgruppe und Reichweite aus `docs/PROJEKT.md` (oder in zwei Sätzen von dir),
   - die Ausgabe des Prüfskripts, unverändert,
   - bei Webseiten zusätzlich das Ergebnis von [seite.js](seite.js).

   **Nicht** mitgeben: warum etwas so gebaut wurde, was du für unproblematisch hältst, was schon einmal besprochen wurde. Genau das soll unabhängig sein.
3. **Zusammenführen** nach `docs/PRUEFUNG.md`: Datum, geprüfter Stand, Funde nach Schwere. Doppeltes zusammenlegen, nichts weglassen und keine Schwere heruntersetzen. Hältst du einen Fund für falsch, schreib deinen Grund daneben und lass die Person entscheiden.
4. **Beheben** und dann **neu prüfen**, mit frischen Prüfern. Eine Korrektur gilt erst als erledigt, wenn die zweite Prüfung sie bestätigt.

## Ohne Agenten oder Befehlszeile
Im normalen Claude-Chat gibt es beides nicht. Lies dann die Anleitungen [sicherheit](../../agents/sicherheit.md) und [recht](../../agents/recht.md) und geh sie nacheinander selbst durch, an allem, was die Person dir gibt. Sag dazu:

- **Es ist nicht unabhängig:** Du prüfst, was du womöglich selbst gebaut hast. Besser ist ein neuer Chat, in dem nur das Projekt und sein Zweck stehen.
- **Was fehlt:** Das Prüfskript lief nicht, also sind Git-Verlauf, bekannte Lücken in fremden Bausteinen und deren Lizenzen ungeprüft.

Vor einer Veröffentlichung mit Anmeldung, Geld oder fremden Daten genügt das nicht, dann die Prüfung in Claude Code machen.

## Schwere
| Stufe | Bedeutung | Folge |
|---|---|---|
| kritisch | Schaden oder Rechtsverstoß ist wahrscheinlich und schwer | **Fest:** keine Veröffentlichung, bis behoben und nachgeprüft |
| wichtig | sollte vorher behoben werden | Person entscheidet mit deiner Empfehlung |
| Hinweis | gut zu wissen | in die Liste |

## Ist ein echter Schlüssel im Verlauf gelandet
Löschen genügt nicht. Zuerst muss die Person ihn beim Anbieter sperren und einen neuen anlegen, erst danach wird aufgeräumt. Schreib den Schlüssel nirgends aus, auch nicht in den Bericht.

## Tiefer prüfen
Bei Anmeldung, eigenem Server, Bezahlung oder sensiblen Daten reicht das hier nicht. Dann zusätzlich, falls vorhanden: `/security-review` für die letzten Änderungen, `differential-review`, das Plugin Claude Security für das ganze Projekt (braucht viel Kontingent). Bei öffentlichen GitHub-Repos Dependabot-Warnungen und Secret Scanning einschalten lassen; das ist eine Einstellung, also nur mit Ja.

## Wann ein Mensch vom Fach nötig ist
Sag es klar, wenn Gesundheitsdaten, Geld, Minderjährige oder gewerbliche Nutzung im Spiel sind, wenn eine Abmahnung kam oder wenn der Recht-Prüfer es sagt. Diese Prüfung ist Orientierung, keine Rechtsberatung.

## Fertig, wenn
kein kritischer Fund offen ist, `docs/PRUEFUNG.md` den geprüften Stand nennt und die Person die offenen Punkte kennt.
