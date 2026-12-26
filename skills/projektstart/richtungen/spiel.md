# Richtung: Spiel

**Reife: Entwurf.** Noch in keinem Projekt erprobt. Stand der Fakten 23.12.2026.

Ein Spiel ist gut, wenn man es noch einmal spielen will. Das findet man nur durch Spielen heraus, nicht durch Planen. Darum läuft hier manches anders als bei Apps.

**Gebaut wird mit dem Skill [spiel](../../spiel/SKILL.md):** Rollen wie in einem Studio, und vor jedem Bau ein [Vergleich](../../spiel/vergleich.md), wie andere es gelöst haben. Wer mehrere Mitarbeiter nebeneinander sehen will, öffnet dazu das [Studio](../../studio/SKILL.md).

## Reihenfolge
1. **Ein Satz:** Was tut man alle paar Sekunden, und warum fühlt es sich gut an?
2. **Graue Klötze.** Nur diese eine Handlung, ohne Grafik, Menü und Geschichte, an einem Nachmittag. Die Person spielt fünf Minuten. **Checkpoint: Will man noch eine Runde?** Wenn nein, die Handlung ändern, nicht die Grafik.
3. **Spielgefühl** auf derselben kleinen Fläche: Reaktion, Gewicht, Ton, siehe unten.
4. **Aussehen** in zwei oder drei Varianten mit dem Skill [gestaltung](../../gestaltung/SKILL.md), Figuren und Gegenstände in den Stufen aus [studio.md](../studio.md).
5. **Ein fertiges Stück:** eine Runde oder ein Level von Anfang bis Ende in Endqualität. Jemand Fremdes spielt, niemand erklärt etwas. **Checkpoint.**
6. Erst dann mehr Inhalt.

Üblich ist, zu groß anzufangen. Ein Spiel, das in fünf Minuten Spaß macht, ist ein guter Anfang.

## Womit bauen
| Fall | Vorschlag | Warum |
|---|---|---|
| Erste Idee, 2D, soll jeder per Link spielen | [Phaser](https://phaser.io) (MIT) | nichts zu installieren, läuft überall im Browser, Claude kann mitspielen und Bilder ansehen |
| 3D im Browser, eher Erlebnis als großes Spiel | [Three.js](https://threejs.org) (MIT), Physik mit [Rapier](https://rapier.rs) (Apache-2.0) | größte Freiheit, dafür Steuerung und Ablauf selbst bauen |
| Größeres Spiel, soll auf Steam oder mehrere Geräte | [Godot](https://godotengine.org) (MIT) mit GDScript | Editor zum Ansehen, Dateien sind Text, Bau per Befehl möglich. Kostet Einarbeitung |
| Sehr realistisches 3D | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine) | stärkste Bilder, großer Aufwand. Vorher den Vergleich lesen |
| Freude am Programmieren selbst | Rust mit [Bevy](https://bevy.org) oder macroquad | schnell und sicher, aber ohne fertigen Editor |
| Karten-, Text- oder Rätselspiel | normale Web- oder iPhone-App | eine Spiele-Engine bringt hier wenig |

Genauer, mit Kosten, Rechner und Zukunft: [Godot, Unreal und Rust im Vergleich](spiel-engines.md).

Im Zweifel im Browser anfangen und die **Spielregeln getrennt** von Bild und Steuerung halten. Ein Umzug kostet dann nur die Oberfläche.

## Spielgefühl
Hier entscheidet sich, ob es sich gut anfühlt. Alles einzeln abschaltbar bauen und im Vergleich spielen.

- **Sofort antworten:** Auf jeden Druck passiert im nächsten Bild etwas, auch wenn die Aktion länger dauert.
- **Ausholen, Treffen, Nachschwingen:** kurz zusammenziehen, schnell auslösen, weich ausfedern. Treffer für 40 bis 80 Millisekunden einfrieren.
- **Verzeihen:** Sprung kurz nach der Kante noch zählen lassen, zu frühe Eingaben 0,1 Sekunden merken.
- **Kamera** folgt etwas verzögert und schaut in Laufrichtung voraus. Wackeln nur bei großen Ereignissen.
- **Ton** ist die halbe Wirkung. Gleiche Geräusche leicht in der Tonhöhe variieren.
- **Weniger Bewegung:** Schalter für Wackeln und Blitze. Nie mehr als drei Blitze pro Sekunde, das kann Anfälle auslösen.

## Figuren und Gegenstände in 3D
Der übliche Weg im Studio: Vorbilder je Teil → Umriss → grobes Modell → **hochaufgelöste Vorlage** → leichtes Spielmodell → Einzelheiten der Vorlage als Textur auf das leichte Modell übertragen („einbacken“) → Skelett → Material und Licht in der Engine → Vergleich mit der Vorlage aus demselben Blickwinkel, dazu die Bildrate vorher und nachher.

- Die Vorlage darf schwer sein, sie ist nur der Maßstab. Vor dem Vereinfachen prüfen, was die Engine selbst übernimmt, in Unreal zum Beispiel Nanite: Es zeigt von sehr feinen Modellen nur so viel, wie auf dem Bildschirm zu sehen ist.
- Rauch, Leuchten und Licht nicht mitnehmen, sondern in der Engine neu bauen und an der Vorlage angleichen.
- Aus der Kamera des Spiels beurteilen, nicht aus der Nähe. Das Budget gehört dorthin, wo man hinschaut.

## Prüfen
- **Regeln** mit normalen Tests, ohne Bild: Punkte, Sieg, Zufall mit festem Startwert, damit sich Fehler wiederholen lassen.
- **Mitspielen lassen:** ein einfaches Skript drückt tausend Runden lang Tasten. Es findet Abstürze und unmögliche Stellen, aber keinen Spaß.
- **Flüssig:** auf dem schwächsten Gerät, das zählen soll, nicht auf dem eigenen PC.
- **Menschen:** drei Personen beim Spielen zusehen, ohne zu helfen. Aufschreiben, wo sie hängen.

## Zu den Menschen
| Ort | Kosten | Wissenswert |
|---|---|---|
| Eigene Website | siehe [Weg Website](../../veroeffentlichen/wege/website.md) | am schnellsten, gut für Versuche |
| [itch.io](https://itch.io/docs/creators/faq) | kostenlos, Anteil am Verkauf frei wählbar | Browser-Spiele laufen direkt auf der Seite. Gut für erste Rückmeldungen |
| [Steam](https://partner.steamgames.com/doc/gettingstarted/appfee) | 100 $ je Spiel, ab 1.000 $ Umsatz verrechnet | Ankündigungsseite mindestens [zwei Wochen](https://partner.steamgames.com/doc/store/coming_soon) vor dem Start, Prüfung der Seite meist 3 bis 5 Werktage, besser 7 einplanen; Ausweis-, Bank- und Steuerangaben durch die Person |
| iPhone, Windows | siehe [veroeffentlichen](../../veroeffentlichen/SKILL.md) | Godot baut für iPhone nur auf einem Mac, also über GitHub |

Bei Godot gilt: Spiele in C# lassen sich [nicht fürs Web bauen](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html), mit GDScript geht es.

## Rechtliches, das bei Spielen dazukommt
- **Altersangabe:** Steam zeigt Spiele ohne gültige Einstufung in Deutschland [nicht an](https://partner.steamgames.com/doc/gettingstarted/contentsurvey/germany). Der Fragebogen von Steam genügt dafür, er muss stimmen.
- **KI-Inhalte:** Steam [fragt danach](https://partner.steamgames.com/doc/gettingstarted/contentsurvey), wenn Bilder, Töne oder Texte im Spiel mit KI entstanden sind.
- **Fremdes:** Spielideen sind frei, Figuren, Namen, Grafiken und Musik nicht. Zu jedem Teil Herkunft und Lizenz notieren.
- **Glücksspiel, Käufe im Spiel, Kinder als Zielgruppe, Bestenlisten mit Namen:** vorher den Skill [pruefen](../../pruefen/SKILL.md) fragen.
