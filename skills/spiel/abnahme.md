# Bereiche und Abnahme

Große Studios trennen, wer etwas macht und wer es abnimmt. Jeder Bereich hat eigene Prüfpunkte, sie stehen am Ende seiner Datei in `rollen/`. Zwischen den Abschnitten des Projekts stehen Tore.

## Der Weg einer Aufgabe
| Stand | Heißt | Wer setzt ihn |
|---|---|---|
| `bereit` | beschrieben, noch nicht begonnen | Leitung |
| `arbeit` | jemand ist dran, niemand sonst fasst es an | wer es macht |
| `abnahme` | fertig, Prüfpunkte selbst durchgegangen, Bild liegt dabei | wer es macht |
| `aendern` | angesehen, etwas stimmt noch nicht, die Rückmeldung steht in der Aufgabe | nur die Person |
| `fertig` | abgenommen | nur die Person |

**Fest:** Abgenommen wird nur von der Person selbst. Schreib nie `stand: fertig` oder `abgenommen_von` in ihrem Namen.

## Eine Aufgabe aufschreiben
Im Studio ist jede Aufgabe eine Datei `Studio/wissen/aufgaben/<Name>.md`. Ohne Studio reicht dieselbe Liste in `docs/STAND.md`.

```
---
bereich: kunst
stand: abnahme
wer: "Mantel"
fertig_wenn: "man den Mantel im Gegenlicht am Umriss erkennt"
bild: "docs/abnahme/mantel.png"
---
Drei Sätze: was gemacht wurde, was anders ist als vorher, was noch offen ist.

## Geprüft
- [x] Liegt neben dem Zielbild: der Saum ist noch zu glatt
- [ ] Herkunft und Lizenz sind notiert: Stoffmuster noch ungeklärt
```

- `bereich` ist der Dateiname aus `rollen/`, `wer` der Name des Mitarbeiters.
- Unter „Geprüft“ steht jeder Prüfpunkt des Bereichs. Abgehakt wird nur, was du wirklich angesehen, gemessen oder ausprobiert hast, mit dem Ergebnis dahinter. Bei allem Offenen steht, warum.
- Zu allem, was man sieht, gehört ein Bild oder kurzes Video aus der Spielkamera. Es liegt im Projekt.
- Kleine Korrekturen brauchen keine Aufgabe.
- Früh zeigen, auch halb fertig. Dann steht dabei, worauf die Person achten soll.

## Die Tore
Ein Tor ist offen, wenn die Person es abgenommen hat. Neues, das hinter ein Tor gehört, kommt danach. Wer ein Tor vorlegt, schreibt eine Aufgabe mit `bereich: leitung` und `tor: <Kürzel>`.

### konzept: Konzept
Kurz: Wir wissen, was wir machen wollen
- Die Spielidee passt in einen Satz
- Das Zielbild steht fest
- Es ist aufgeschrieben, was das Spiel ausdrücklich nicht wird

### prototyp: Prototyp
Kurz: Es macht schon mit grauen Klötzen Spaß
- Die wichtigste Handlung ist spielbar
- Die riskanteste Technik ist ausprobiert
- Jemand außerhalb des Teams hat gespielt und wollte noch einmal

### ausschnitt: Fertiger Ausschnitt
Kurz: Ein kurzes Stück in voller Qualität
- Einige Minuten sehen aus und klingen wie das fertige Spiel
- Es läuft auf dem schwächsten Gerät, das zählen soll
- Es ist bekannt, wie lange ein weiteres solches Stück dauert

### alpha: Alpha
Kurz: Alles ist drin, noch nicht alles ist schön
- Alle wichtigen Teile sind da und greifen ineinander
- Man kann vom Anfang bis zum Ende durchspielen
- Ab jetzt kommt nichts Neues mehr dazu, höchstens etwas weg

### beta: Beta
Kurz: Inhalt fertig, es geht nur noch um Fehler
- Alle Inhalte sind endgültig
- Kein bekannter Fehler hält das Spiel an
- Altersfreigabe, Datenschutz und Regeln der Läden sind geklärt

### gold: Bereit zur Veröffentlichung
Kurz: Diese Fassung bekommen die Spieler
- Diese Fassung ist auf einem fremden Rechner geprüft
- Die Seite im Laden ist fertig und stimmt mit dem Spiel überein
- Es gibt einen Weg zurück, falls nach dem Start etwas schiefgeht

## Woher das kommt
- **Bereiche:** [Ubisoft](https://www.ubisoft.com/en-us/company/careers/our-jobs) ordnet seine Berufe unter anderem nach Animation, Kunst, Ton, Daten, Design, Produktion, Qualität und Spielerzufriedenheit, Marketing und Software. [Larian](https://larian.com/careers) führt zusätzlich eigene Teams für Zwischenszenen, Leveldesign, Übersetzung, Texte und Werkzeuge. [Naughty Dog](https://www.naughtydog.com/careers) sucht eigens für Spielerforschung. Die Aufteilung in zwanzig Bereiche ist unsere, für ein kleines Team mit Claude.
- **Abnahme:** Der Ablauf folgt Kitsu, einem Werkzeug für Film- und Spielestudios: [Stände](https://kitsu.cg-wire.com/guides/task-configuration/managing-task-statuses/) von „bereit“ über „wartet auf Abnahme“ und „noch einmal“ bis „fertig“, und eine [Durchsicht](https://kitsu.cg-wire.com/guides/review-publishing/review/), bei der frühere Fassungen erhalten bleiben. Dass man früh und offen zeigt, vertritt [Phoenix Labs, GDC 2022](https://gdcvault.com/play/1028075/Share-Early-Share-Often-Transparency), frei ist nur die Beschreibung.
- **Tore:** Alpha, Beta und Endfassung wie in dieser [Übersicht für Unity-Projekte](https://pctechmag.com/2026/06/unity-production-milestones-what-each-stage-should-deliver/), ein Fachartikel, kein Studio. Konzept und Prototyp sind dort eine gemeinsame Vorbereitung, hier getrennt, damit die Idee vor dem Bauen geprüft wird.
- **Barrierefreiheit und Laden:** [Xbox Accessibility Guidelines](https://docs.xbox.com/build/game-principles/accessibility/xbox-accessibility-guidelines) und die [Prüfung vor dem Start bei Steam](https://partner.steamgames.com/doc/store/review_process).
