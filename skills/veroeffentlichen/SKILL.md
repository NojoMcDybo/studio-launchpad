---
name: veroeffentlichen
description: Bringt eine Website, eine iPhone-App (ohne eigenen Mac) oder ein Windows-Programm online, immer mit demselben Ablauf aus Prüfen, Testversion, Freigabe, Veröffentlichung, Nachprüfung und Rückweg. Nutzen bei "online stellen", "veröffentlichen", "in den App Store", "TestFlight", "Installer", "neue Version rausbringen", "Update verteilen", "Domain" oder wenn eine Veröffentlichung schiefging und zurück soll. Nicht zum bloßen Bauen oder Ansehen auf dem eigenen Rechner.
---

# Veröffentlichen

**Ziel:** Jede Version kommt auf demselben, wiederholbaren Weg zu den Menschen, und man kommt immer zurück.

## Ein Verlauf für alle Wege
| Schritt | Was passiert | Wer |
|---|---|---|
| 1 Vorbereiten | Konten, Namen, Pflichtangaben, Schlüssel. Passende Vorlage einrichten | gemeinsam |
| 2 Bauen | auf GitHub, nicht auf dem eigenen Rechner, damit es wiederholbar bleibt | automatisch |
| 3 Prüfen | Tests im Ablauf; dazu der Skill [pruefen](../pruefen/SKILL.md) vor der ersten Veröffentlichung und bei jeder größeren Änderung | automatisch und du |
| 4 Testversion | nur für die Person selbst oder eingeladene Tester | gemeinsam |
| 5 **Freigabe** | Checkpoint: Testversion angesehen, Prüfergebnis bekannt, ausdrückliches Ja | nur die Person |
| 6 Veröffentlichen | aus genau dem Stand, der getestet wurde | du, nach dem Ja |
| 7 Live nachprüfen | wie ein fremder Mensch: Adresse öffnen, installieren, Impressum finden | du |
| 8 Rückweg | vorher notieren, wie es zurückgeht, und den letzten guten Stand kennen | du |

**Fest** sind 3, 5, 7 und 8 sowie: keine Zugangsdaten in Dateien oder im Chat, kritische Prüffunde stoppen die Veröffentlichung, getestet und veröffentlicht wird derselbe Stand. Alles andere ist Standard.

## Der passende Weg
Lies genau eine Datei, sie nennt Vorlage, Kosten, Handgriffe der Person und Stolpersteine:

- Website oder Web-App: [wege/website.md](wege/website.md)
- iPhone, ohne eigenen Mac: [wege/iphone.md](wege/iphone.md)
- Windows-Programm: [wege/windows.md](wege/windows.md)

Spiele auf Steam oder itch.io: [richtungen/spiel.md](../projektstart/richtungen/spiel.md).

Passt keiner davon (Android, Mac, Server), gilt der Verlauf trotzdem. Recherchiere den Weg an offizieller Stelle, geh ihn und schlag ihn danach als neue Wege-Datei für das Launchpad vor.

Hat das Projekt schon einen funktionierenden Ablauf, bleibt er. Vergleiche ihn mit dem Verlauf oben und nenne nur, was fehlt.

## Regeln ändern sich
Store-Regeln, Preise und Rechtliches in den Wege-Dateien tragen ein Datum. Ist es älter als drei Monate oder hängt eine Entscheidung daran, sieh an der verlinkten offiziellen Stelle nach, bevor du dich darauf berufst.

## Was nur die Person tun kann
Konten anlegen, Verträge annehmen, bezahlen, Passwörter und Schlüssel eintragen, Prüffragen der Stores beantworten. Gib dafür eine kurze Liste mit Link und genauer Stelle und warte. Lies Schlüssel nie aus dem Chat und bitte nie darum. Einen Schlüssel als Datei trägt sie so ein, dass er nicht im Verlauf landet: im Browser unter Repository › Settings › Secrets and variables › Actions. Für Apple-Schlüssel gibt es unter Windows ein Fenster, in dem sie nur die Datei auswählt: [wege/iphone.md](wege/iphone.md#schlüssel-eintragen-mit-dem-fenster).

## Fertig, wenn
die Version dort erreichbar ist, wo Menschen sie holen, die Nachprüfung bestanden ist, `docs/STAND.md` Version, Datum und Rückweg nennt und Checkpoint 5 geführt wurde.
