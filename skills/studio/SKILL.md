---
name: studio
description: Öffnet das Studio, eine Übersicht im eigenen Fenster für ein Spieleprojekt. Dort sieht man Claude-Sitzungen als Mitarbeiter mit Rollen, schreibt ihnen, sammelt Wissen und bewertet es. Nutzen bei "öffne das Studio", "richte das Studio ein", "ich will sehen, woran Claude arbeitet", "Studio startet nicht" oder wenn jemand für ein Spiel in Unreal oder Godot mehrere Mitarbeiter nebeneinander möchte. Nicht für einzelne Aufgaben am Spiel, dafür gibt es spiel.
---

# Das Studio

**Ziel:** Ein Fenster, in dem man sieht, wer woran arbeitet, und unten hineinschreibt, was als Nächstes passieren soll.

Es läuft nur auf dem eigenen Rechner. Jeder Mitarbeiter ist eine normale Claude-Sitzung mit der eigenen Anmeldung, es braucht keinen zusätzlichen Schlüssel.

**Reife: Entwurf.** Unter Windows erprobt, auf dem Mac noch nicht. Sag das dazu, wenn jemand einen Mac hat.

## Voraussetzungen
Node.js ab Version 20.11 (`node --version`) und Claude Code im Terminal (`claude --version`). Fehlt etwas, sag, was und woher, und installiere es nur mit Ja.

## Einrichten
1. Stell den Projektordner fest. Bei Unreal oder Godot ist es der Ordner mit `*.uproject` oder `project.godot`, oder der darüber. Im Zweifel fragen.
2. Frag, wie das Studio die Person nennen soll und wie das Spiel heißt, falls du es nicht weißt.
3. Kündige an, was entsteht: ein Ordner `Studio`, eine Startdatei, ein Ablauf unter `.claude/skills/studio` und ein Abschnitt in der `CLAUDE.md`. Vorhandenes wird nicht überschrieben.
4. Ausführen:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/studio/einrichten.mjs" "<Projektordner>" --person "<Name>" --name "<Spiel>"
   ```
5. Bitte die Person, im Projektordner doppelt auf **„Studio starten“** zu klicken. Starte es nicht selbst als Hintergrundbefehl, sonst endet es mit dieser Sitzung.

## Danach
- **Zielbild und Spielidee** sind die ersten beiden Einträge und noch leer. Hilf, sie zu füllen, mit dem Skill [projektstart](../projektstart/SKILL.md).
- **Unten schreiben** genügt. Claude gibt den Auftrag an den Richtigen weiter oder legt jemanden mit passender Rolle an. Die Rollen und den Vergleich vor dem Bauen erklärt [spiel](../spiel/SKILL.md).
- **Bereiche:** zwanzig, aufgeteilt wie in einem großen Studio. Jeder hat eine eigene Seite mit Aufgaben, Mitarbeitern und Prüfpunkten. Darüber steht der Weg des Spiels mit sechs Toren von Konzept bis Veröffentlichung.
- **Abnahme:** Fertiges liegt unter „Wartet auf deine Abnahme“, Sichtbares neben dem Zielbild. „Ändern lassen“ schickt die Rückmeldung zurück an den, der es gemacht hat. Nimm nie etwas an Stelle der Person ab. Regeln: [abnahme](../spiel/abnahme.md).
- **Verbrauch:** Jeder Mitarbeiter verbraucht vom eigenen Claude-Kontingent, mehrere gleichzeitig entsprechend mehr.
- **Freigaben:** Wer etwas ausführen will, fragt im Studio. Erteile sie nie an Stelle der Person.

## Wenn es klemmt
| Meldung oder Zeichen | Lösung |
|---|---|
| „Anschluss ist schon belegt“ | in `Studio/studio.json` bei `port` eine andere Zahl eintragen |
| „Launchpad wurde nicht gefunden“ | das Plugin ist nicht mehr installiert, siehe README |
| Claude Code wurde nicht gefunden | `claude` im Terminal installieren, danach neu starten |
| Fenster zu, aber es läuft weiter | das kleine Konsolenfenster „Studio“ in der Taskleiste schließen |

## Fest
- **Nur Projekte öffnen, denen man vertraut.** Regeln, Einstellungen und Startdateien eines fremden Projekts wirken auf die Mitarbeiter, wie bei Claude Code selbst.
- Gespräche liegen lesbar in `Studio/protokoll/` und werden nicht mit ins Repo genommen. Prüfe vor einer Veröffentlichung des Spiels trotzdem, was unter `Studio/` mitgeht.

## Eigene 3D-Welt
Ein Projekt kann eine vereinfachte Ansicht seiner Welt zeigen. Dafür setzt `Studio/server.mjs` nach dem Laden `wege.welt` auf einen Ordner mit einer `welt.js`, eigene Daten kommen über `wege["/welt/…"]`. Das ist Programmierarbeit für ein bestimmtes Spiel und nichts für den Anfang.
