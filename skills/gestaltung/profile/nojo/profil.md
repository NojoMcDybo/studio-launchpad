# Design-Profil „nojo“ (Voreinstellung)

Ruhige graue Flächen, Glas über dem Inhalt, Licht als Information. Dunkel ist die Hauptfassung, hell gibt es dazu.

## Grundsätze
1. **Grau statt Schwarz.** Grund `#1c1c1e`, Flächen in Stufen darüber.
2. **Farbe hat eine Bedeutung.** Gut, Achtung, Fehler, eine Akzentfarbe. Keine Farbe als Schmuck.
3. **Glas schwebt.** Nur für Bedienelemente über dem Inhalt (Leisten, Fensterknöpfe, Menüs), nie für Textflächen.
4. **Licht zeigt etwas an:** wo man ist, was gewählt ist, was gerade passiert.
5. **Ein Element darf zwei Dinge.** Lieber ein Schalter, der auch anzeigt, als Schalter plus Anzeige.
6. **Federnd, nicht hüpfend.** Bewegung erklärt, woher etwas kommt. Eine Kurve, drei Federn.
7. **Feine Linien.** Symbole im 24er-Raster, Strich 1,6, runde Enden. Gleiche Bedeutung, gleiches Symbol.
8. **Ruhige Zahlen.** Ziffern gleich breit, große Werte in der Display-Schrift.

## Dateien
| Datei | Wofür |
|---|---|
| `nojo-ui.css` | Farben, Formen, Bausteine: `.n-window .n-glass .n-liquid .n-card .n-btn .n-ico .n-seg .n-switch .n-pill .n-bar .n-input` |
| `nojo-ui.ts` | Verhalten: `glassLight() liquid() segments() windowControls() lightScroller()` |
| `nojo-icons.ts`, `icons/*.svg` | 88 Symbole; `icon("check")` oder als einzelne Datei |
| `bewegung.js` | Federn und die Helfer `lift` und `reveal`, braucht Motion |
| `muster.css`, `muster.js` | Bewegungsmuster ohne Bibliothek, siehe unten |
| `Nojo.swift` | Farben, Federn, Vibration und Glas für iPhone-Apps |

Nur kopieren, was das Projekt braucht. Eine einfache Website kommt meist mit `nojo-ui.css` und einzelnen SVG-Dateien aus.

## Bewegungsmuster
Der Gedanke dahinter: **Nichts taucht aus dem Nichts auf.** Alles kommt von dort, wo man hingesehen oder geklickt hat, und geht dorthin zurück. So versteht man ohne Erklärung, wo man ist.

| Muster | Wofür |
|---|---|
| `wachsen()` | Die angeklickte Karte wird zur geöffneten Ansicht. Beim Zurück schrumpft sie auf ihren Platz, `landen()` lässt sie kurz aufleuchten |
| `aufgehen()` | Menüs und Tafeln öffnen sich als Kreis aus dem Klickpunkt |
| `kreiswechsel()` | Hell und dunkel, oder ein Wechsel der ganzen Stimmung |
| `umordnen()` | Sortieren, filtern, Stapel auffächern: jedes Teil gleitet einzeln an seinen Platz |
| `ziehen()` | Anordnen mit der Hand. Das Losgelassene gleitet von dort weiter, wo man es losließ |
| `.n-beiseite` | Kommt etwas Zweites dazu, tritt das Erste einen Schritt zurück |
| `.n-laedt`, `.n-fertig` | Der Platzhalter hat schon die richtige Form, dann deckt sich der Inhalt auf |
| `.n-wachs`, `.n-druck` | Balken wachsen nacheinander; Knöpfe geben sofort nach und federn zurück |

**Zeiten:** Druck 0,07 s hinein und 0,36 s zurück, Feld auf 0,46 s und zu 0,22 s, Ansicht 0,5 s, Umordnen 0,6 s mit 0,02 s Versatz. Schließen ist immer schneller als Öffnen.

**Keine Bewegung,** wo jemand schnell hin und her schaltet, etwa beim Blättern durch ähnliche Einträge oder in der Zeitleiste. Dort stört jede Zehntelsekunde.

Für Spiele gilt anderes, siehe [Spielgefühl](../../../projektstart/richtungen/spiel.md).

## Lesbarkeit
- `--n-faint` ist für Nebensächliches auf Grund und Karten (`--n-bg`, `--n-surface`). Auf `--n-surface-2` und heller `--n-dim` nehmen.
- Zustände nie nur über Farbe zeigen, immer mit Symbol oder Wort.

## Schrift
Systemschrift. Unter Windows ist das Segoe UI, auf dem iPhone San Francisco; beide werden **nicht mitgeliefert**, das erlauben ihre Lizenzen nicht. Soll eine Seite überall gleich aussehen, eine Schrift mit freier Lizenz (SIL OFL) wählen und selbst ausliefern.

## Glas je Plattform
- Chromium (Chrome, Edge, Windows-Apps mit WebView2): `.n-liquid` bricht den Hintergrund am Rand.
- Safari und Firefox: dieselbe Klasse zeigt weiches Milchglas.
- iPhone: echtes Liquid Glass nur in nativen Ansichten (`nGlas()`), nicht in einer Web-Hülle.
