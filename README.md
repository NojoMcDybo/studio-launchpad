# Studio Launchpad

Ein Plugin für Claude Code. Es begleitet Projekte von der Idee bis zur Veröffentlichung und ist für Menschen gedacht, die nicht programmieren.

Man beschreibt in normalen Worten, was entstehen soll. Claude klärt das Ziel, zeigt Entwürfe zum Ansehen, baut, lässt unabhängig prüfen und bringt das Ergebnis online. Zwischendurch hält es an und fragt, ob das Ziel noch stimmt.

## Was drin ist

| Teil | Aufgabe | Springt an bei |
|---|---|---|
| `projektstart` | Ziel klären, mögliche Richtungen, Steckbrief, Checkpoints | „Ich will eine Website für …“, „Ich will ein Spiel machen“ |
| `gestaltung` | Aussehen, Symbole, Bewegung, Varianten zum Auswählen | „Mach das schöner“ |
| `spiel` | Spiele in Unreal und Godot: Bereiche und Abnahme wie in einem Studio, vor jedem Bau ein Vergleich, wie andere es gelöst haben | „Wie machen das andere Spiele?“ |
| `studio` | ein Fenster für Spieleprojekte: Mitarbeiter, Aufträge, bewertetes Wissen | „Richte das Studio ein“ |
| `veroeffentlichen` | ein Ablauf für Website, iPhone (ohne Mac) und Windows | „Das soll online“ |
| `pruefen` | Prüfskript und zwei unabhängige Prüfer für Sicherheit und Recht | „Darf ich das so veröffentlichen?“ |
| `pflege` | hält das Launchpad aktuell | „Was sollte das Launchpad lernen?“ |
| `weiterentwicklung` | Agent, der im Hintergrund nach Verbesserungen und neuen Möglichkeiten schaut | „Was ginge besser?“, „Wohin könnte das gehen?“ |

Alles auf einer Seite zeigt [uebersicht.html](uebersicht.html): der Verlauf, das mitgelieferte Aussehen, Bewegungen zum Ausprobieren, ein Vergleich für Spiele und die Bibliothek. Die Datei herunterladen und im Browser öffnen, oder nach dem Installieren schreiben: „Zeig mir die Übersicht des Launchpads“.

Die **Bibliothek** sammelt gezeichnete Design-Ideen, Repos und Werkzeuge zum Stöbern. Zu jedem Eintrag steht, wofür er gut ist und ob man ihn benutzen darf. Installiert ist davon nichts. Zum Nachlesen gibt es sie auch [als Text](skills/gestaltung/bibliothek.md).

Fragt Claude, ob es Dateien aus dem Ordner des Launchpads lesen darf, ist das in Ordnung: Dort liegen seine Anleitungen.

Kleine Änderungen wie ein Tippfehler laufen ohne das Launchpad. Fest vorgegeben sind Sicherheit, Recht, Datenschutz, Freigaben und der Rückweg. Von allem anderen darf ein Projekt abweichen, auch beim Aussehen.

## Installieren

Nötig sind [Claude Code](https://code.claude.com/docs/en/overview) (Desktop-App oder Terminal) mit eigenem Zugang und [Git](https://git-scm.com/downloads). Das Prüfskript braucht zusätzlich [Node.js](https://nodejs.org) ab Version 20.

**Desktop-App:** Im Reiter „Code“ eine neue Sitzung öffnen und schreiben:

> Führe bitte diesen Befehl aus: `claude plugin install studio-launchpad --marketplace NojoMcDybo/studio-launchpad`

**Terminal:** denselben Befehl selbst eingeben:

```
claude plugin install studio-launchpad --marketplace NojoMcDybo/studio-launchpad
```

Danach eine neue Sitzung beginnen. Kommt die Meldung, dass `--marketplace` unbekannt ist, hilft vorher `claude update`.

## Das erste Projekt

1. Einen leeren Ordner anlegen und in Claude Code öffnen.
2. Schreiben, was entstehen soll, zum Beispiel: „Ich will eine Website für unseren Lauftreff. Man soll sehen, wann und wo wir laufen.“
3. Fragen beantworten, ein paar auf einmal. Zu jeder gibt es eine Empfehlung. Wer genug gefragt wurde, schreibt „mach“.
4. Einen Entwurf auswählen.
5. Die erste Version ausprobieren und sagen, was nicht passt.

Im Projekt entstehen zwei lesbare Dateien: `docs/PROJEKT.md` mit dem Ziel auf einer Seite und `docs/STAND.md` mit allem, was entschieden wurde und offen ist. Eine spätere Sitzung macht damit weiter.

Konten, Verträge, Zahlungen und Passwörter erledigt man selbst. Claude lädt hoch, veröffentlicht, löscht oder installiert erst nach einem ausdrücklichen Ja.

## Das Studio für Spiele

Im Ordner des Spiels eine Sitzung öffnen und schreiben: „Richte das Studio ein“. Danach liegt dort eine Datei „Studio starten“, ein Doppelklick öffnet das Fenster.

- Unten schreibt man, was passieren soll. Claude gibt es an einen Mitarbeiter mit passender Rolle weiter, zum Beispiel Kunst, Technik oder Test.
- Zwanzig Bereiche haben je eine eigene Seite mit Aufgaben und Prüfpunkten, dazu eine Tafel mit allen Aufgaben nach Stand. Fertiges legt der Mitarbeiter zur Abnahme vor, abnehmen kann man nur selbst.
- Bevor etwas Neues gebaut wird, sucht er heraus, wie andere Spiele es gelöst haben. Das ist eine feste Anweisung, und das Studio meldet zu dünne Vergleiche. Eine Garantie für gute Quellen ist es nicht.
- Ideen, Bilder und Entscheidungen bekommen eine Bewertung. Daran erkennt jeder Mitarbeiter, was gilt und was nur eine Anregung ist.

Es braucht zusätzlich [Node.js](https://nodejs.org) ab 20.11 und Claude Code im Terminal. Unter Windows erprobt, auf dem Mac noch nicht. Jeder Mitarbeiter verbraucht vom eigenen Claude-Kontingent. Nur Projekte öffnen, denen man vertraut.

## Eigene Abläufe

Das Launchpad kennt Website, iPhone und Windows genauer, für Spiele in Unreal und Godot gibt es Bereiche, Vergleiche und das Studio als Entwurf. Alles andere ist genauso möglich: Claude sucht dann einen passenden Weg und schreibt auf, was sich bewährt hat.

- Ein Ablauf für **ein Projekt** liegt dort unter `.claude/skills/`. Er geht dem Launchpad vor, außer bei den festen Regeln.
- Hat er in einem zweiten Projekt geholfen, kann er unter `~/.claude/skills/` für **alle eigenen Projekte** gelten.
- Nützt er auch anderen, kann er als Vorschlag **ins Launchpad** kommen.

Es genügt zu sagen: „Merk dir das als Ablauf für dieses Projekt.“

Der Agent `weiterentwicklung` läuft bei größeren Projekten neben der Arbeit mit, bevor die erste Version gezeigt wird und nach einer Veröffentlichung. Er ändert nichts und macht höchstens drei Vorschläge. Was abgelehnt wurde, schlägt er nicht noch einmal vor.

## Eigenes Aussehen

Mitgeliefert wird das Profil „nojo“: graue Flächen, Glas, feine Linien. Wer etwas anderes möchte, sagt es beim Start. Für mehrere Projekte lohnt sich ein eigenes Profil: ein Ordner mit einer `profil.md`, aufgebaut wie [das mitgelieferte](skills/gestaltung/profile/nojo/profil.md). Farben, Bausteine und Bewegungen zeigt die Übersicht.

## Aktualisieren

Updates kommen bei fremden Plugins nicht von selbst. Zwei Möglichkeiten:

- **Automatisch:** im Terminal `claude` starten, `/plugin` eingeben, Reiter „Marketplaces“, „nojo“ wählen und Auto-Update einschalten.
- **Von Hand:** `claude plugin update studio-launchpad@nojo`

Was sich geändert hat, steht im [Änderungsprotokoll](CHANGELOG.md).

## Entfernen

```
claude plugin uninstall studio-launchpad@nojo
claude plugin marketplace remove nojo
```

Projekte bleiben unverändert, sie enthalten nur eigene Kopien.

## Was das Plugin auf dem Rechner tut

Es besteht aus Texten für Claude, Vorlagen, einem Prüfskript und dem Studio. Das Studio läuft nur, wenn man es selbst startet, bis man es schließt. Es ist nur vom eigenen Rechner aus erreichbar, startet Claude-Sitzungen im Projektordner und schreibt die Gespräche dort nach `Studio/protokoll/`. Sonst läuft außerhalb einer Sitzung nichts. Es sammelt keine Daten und verbindet sich mit keinem eigenen Server. Das Prüfskript liest nur. Mit `npm audit` schickt es die Liste der verwendeten Pakete an npm, `--ohne-netz` schaltet das ab. Der Recht-Prüfer und der Agent `weiterentwicklung` suchen im Internet nach Regeln und neuen Möglichkeiten und sind angewiesen, dabei keine Projektinhalte weiterzugeben.

## Grenzen

- Die rechtliche Prüfung gibt Orientierung für Deutschland und die EU. Sie ist keine Rechtsberatung.
- Ein sauberes Prüfergebnis beweist nicht, dass ein Projekt sicher ist. Bei Anmeldung, Bezahlung oder sensiblen Daten braucht es eine tiefere Prüfung.
- Preise und Store-Regeln tragen ein Datum und können überholt sein.

## Lizenz

Code, Skills und Vorlagen: [MIT](LICENSE). Symbole und Gestaltungstexte des Profils „nojo“: [CC BY 4.0](LICENSE-GESTALTUNG.md). Woher alles stammt: [HERKUNFT.md](HERKUNFT.md).
