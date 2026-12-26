---
name: spiel
description: Arbeitet an einem Spiel wie ein Studio, mit festen Rollen und einem Vergleich vor jedem Bau ("Wie haben große Studios das gelöst?"). Nutzen bei Arbeit an Spielen in Unreal Engine oder Godot, also Mechanik, Figur, Level, Kamera, Spielgefühl, Grafik, Ton, Leistung und Probespiel, sowie bei "welche Werkzeuge gibt es für Unreal", "welche Skills für Godot" oder "wie machen das andere Spiele". Für eine ganz neue Spielidee zuerst projektstart. Nicht für reine Programmfehler mit klarer Ursache.
---

# Ein Spiel bauen wie ein Studio

**Ziel:** Jede Aufgabe geht durch die richtigen Hände, und niemand fängt an, bevor klar ist, wie andere das Problem gelöst haben.

**Reife: Entwurf.** Aus einem Projekt entstanden, das zweite steht aus.

## Die Bereiche
Aufgeteilt wie in großen Studios. In den meisten Projekten sind am Anfang nur wenige besetzt; jede Datei nennt mit „Ab“, ab welchem Abschnitt ihr Bereich wichtig wird.

| Gruppe | Bereiche |
|---|---|
| Führung | [Leitung](rollen/leitung.md), [Recherche](rollen/recherche.md) |
| Spiel und Geschichte | [Spieldesign](rollen/spieldesign.md), [Geschichte und Texte](rollen/geschichte.md), [Welt und Level](rollen/welt.md) |
| Bild und Ton | [Künstlerische Leitung](rollen/kunst.md), [Modelle und Material](rollen/modelle.md), [Licht und Effekte](rollen/licht.md), [Animation und Spielgefühl](rollen/animation.md), [Szenen und Kamera](rollen/film.md), [Menüs und Anzeigen](rollen/oberflaeche.md), [Ton und Musik](rollen/ton.md) |
| Technik | [Technik](rollen/technik.md), [Werkzeuge und Bauen](rollen/werkzeuge.md) |
| Prüfen | [Test und Probespiel](rollen/test.md), [Spielerforschung](rollen/spieler.md), [Barrierefreiheit](rollen/zugang.md), [Sprachen](rollen/sprachen.md) |
| Nach draußen | [Vorstellung und Gemeinschaft](rollen/markt.md), [Veröffentlichung und Betrieb](rollen/veroeffentlichung.md) |

Jeder Bereich hat eigene Prüfpunkte. Wie eine Aufgabe zur Abnahme kommt und welche Tore das Projekt durchläuft: [abnahme.md](abnahme.md).

## Von Tisch zu Tisch
| Schritt | Wer | Ergebnis | Weiter, wenn |
|---|---|---|---|
| 1. Aufgabe | [Leitung](rollen/leitung.md) | ein Satz „Fertig, wenn man … sieht oder spielt“ | die Person nickt oder es ist offensichtlich |
| 2. Vergleich | [Recherche](rollen/recherche.md) | halbe Seite nach [vergleich.md](vergleich.md) | zwei verschiedene Vorbilder, die Engine und eine Entscheidung dastehen |
| 3. Entwurf | [Spieldesign](rollen/spieldesign.md), [Kunst](rollen/kunst.md), [Welt](rollen/welt.md), [Animation](rollen/animation.md), [Ton](rollen/ton.md) oder ein anderer Bereich | Skizze, graue Klötze oder kleiner Versuch | er ohne Einzelheiten schon wirkt |
| 4. Bau | [Technik](rollen/technik.md) mit der Rolle aus Schritt 3 | es läuft im Spiel, im Budget | gemessen statt geschätzt |
| 5. Prüfung | [Test](rollen/test.md) | Liste der Fehler, „noch von keinem Menschen gespielt“, bis es jemand gespielt hat | der Satz aus Schritt 1 stimmt |
| 6. Abnahme | die Person, spielt oder sieht es selbst an | abgenommen oder ändern, mit Rückmeldung | nur sie nimmt ab |

Kleine Korrekturen gehen direkt zu Schritt 4 und 5.

**Allein im Gespräch** nimmst du die Rollen nacheinander ein. Lies die Datei der Rolle, bevor du sie einnimmst, und sag in einem Halbsatz, wer gerade dran ist. Schritt 5 schaut neu auf die Sache: nicht begründen, warum es so gebaut wurde, sondern prüfen, ob es stimmt.

**Im Studio** gehört jeder Mitarbeiter fest zu einem Bereich. Wer es öffnen oder für ein Projekt einrichten will, nimmt den Skill [studio](../studio/SKILL.md).

## Fest
- **Erst vergleichen, dann bauen.** Wann es nötig ist und wann nicht, steht in [vergleich.md](vergleich.md). Hat die Person es eilig, kürz den Text auf drei Sätze, lass den Vergleich aber nicht weg, außer sie sagt es ausdrücklich.
- **Gestartet, dann abgegeben.** Was gebaut ist, läuft vor der Abgabe einmal in der Engine, ohne Fehler in der Ausgabe. In Godot zum Beispiel `godot --headless --path <Projekt> --import`, danach dasselbe mit `--quit-after 120`. Ist die Engine nicht zu finden, frag nach dem Ort und schreib ihn in die `CLAUDE.md` des Projekts. Geht es gar nicht, steht „nicht gestartet“ ganz oben in der Antwort.
- **Installiert wird nur mit Ja**, auch Erweiterungen für die Engine und Skills. Vorher sagen, was sie dürfen und welche Lizenz sie haben.
- **Vor großen Umbauten sichern.** Projektdateien von Unreal sind meist nicht als Text lesbar und lassen sich nicht zusammenführen, deshalb arbeitet an derselben Karte immer nur einer.

## Passend zur Engine
Stell zuerst fest, womit gearbeitet wird: `*.uproject` heißt Unreal (`EngineAssociation` nennt die Version), `project.godot` heißt Godot (`config/features`). Welche geprüften Erweiterungen, Anbindungen und Skills es gibt und was ich empfehle: [werkzeuge.md](werkzeuge.md). Reihenfolge der ersten Schritte, Spielgefühl und der Weg in die Läden: [Richtung Spiel](../projektstart/richtungen/spiel.md).

## Warum so
- **Valve** beschreibt sein Vorgehen bei Half-Life 2 als Versuchsreihe: Ziel festlegen, Entwurf als Vermutung, Probespiel als Versuch, auswerten, wiederholen, in Schritten von ein bis zwei Wochen. Fertig war es, wenn das Zusehen nicht mehr wehtat. [Folien, GDC 2006](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf)
- **Insomniac** brach nach einem halben Jahr Vorarbeit ein Projekt ab, das nicht überzeugte, und baute für Ratchet & Clank dann in drei Monaten über 35 Waffen und Geräte als Versuch. Viele flogen wieder raus. [Rückblick, 2003](https://www.gamedeveloper.com/game-platforms/postmortem-insomniac-games-i-ratchet-clank-i-)
- **Volition** nutzt ein fertiges Teilstück als Tor: Es zeigt, ob das Team weiß, was es baut und wie. [Vortrag, GDC 2015](https://gdcvault.com/play/1022328), frei ist nur die Beschreibung.
- Dass jede Rolle dieselbe Sache anders sieht, zeigt Liz England an [einer einzigen Tür](https://lizengland.com/blog/the-door-problem/).

## Fertig, wenn
der Satz aus Schritt 1 stimmt, der Vergleich aufgeschrieben ist, die Prüfpunkte des Bereichs durchgegangen sind und ein Mensch es gespielt hat oder klar dabeisteht, dass das noch fehlt.
