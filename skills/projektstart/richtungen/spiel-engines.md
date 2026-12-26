# Godot, Unreal und Rust im Vergleich

Stand 23.12.2026. Lesen, wenn ein Spiel mehr werden soll als ein Versuch im Browser, oder wenn jemand nach einer dieser drei fragt.

**Kurz:** Für fast alle ist **Godot** der Anfang. **Unreal** lohnt sich für sehr realistisches 3D, steht aber vor einem Umbruch. **Rust** passt zu Leuten, die Freude am Programmieren selbst haben.

| | Godot 4.8 | Unreal Engine 5.9 | Rust mit Bevy 0.20 |
|---|---|---|---|
| Was man sieht | übersichtlicher Editor | sehr mächtiger, voller Editor | kein fertiger Editor, fast alles ist Code |
| Einstieg ohne Programmieren | gut, kleine Sprache GDScript | Baukasten „Blueprints“, viel zu lernen | schwer |
| Zusammenarbeit mit Claude | Szenen und Code sind [Textdateien](https://docs.godotengine.org/en/stable/engine_details/file_formats/tscn.html), Bau und Test per Befehl | [offizielle Anbindung](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-mcp-in-unreal-editor), experimentell, der Editor muss laufen | alles Text, der Übersetzer findet viele Fehler früh; Wissen veraltet schnell |
| Kosten | frei, MIT | frei bis 1 Mio. $ Umsatz je Spiel, danach 5 % | frei, MIT oder Apache-2.0 |
| Rechner | [4 GB Speicher](https://docs.godotengine.org/en/stable/about/system_requirements.html), Download unter 100 MB, Bauvorlagen bis 1,5 GB | [empfohlen 32 GB, Grafikkarte mit 8 GB](https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine), Platz im Bereich von 100 GB | normaler PC, Baureste werden mehrere GB groß |
| Im Browser spielbar | ja, mit GDScript | seit 5.9 experimentell, braucht eine selbst gebaute Engine | ja |
| iPhone | Bau nur mit macOS, über GitHub möglich | zum Verteilen ein Mac nötig | Bau nur mit macOS |
| Konsolen | über [Anbieter](https://godotengine.org/consoles/) | direkt vorgesehen | kaum erschlossen |
| Beständigkeit | ruhige 4er-Reihe | nächste Fassung bricht mit Bisherigem | etwa alle drei Monate Änderungen, die Anpassungen erzwingen |
| Bekanntes Beispiel | Slay the Spire 2 | viele große Produktionen | Tiny Glade, mit angepasstem Bevy |

## Was die Entscheidung kippt
- **Unreal 6 kommt ohne Blueprints.** Epic hat das im November 2026 [angekündigt](https://www.gamedeveloper.com/programming/unreal-engine-6-to-remove-blueprints-and-actor-gameplay-framework-from-the-beginning). An ihre Stelle treten die Sprache Verse und ein neuer Aufbau, einen Termin gibt es nicht. Unreal 5 wird weiter gepflegt. Wer jetzt neu anfängt, lernt also einen Baukasten, der ausläuft. Wer kein festes Unreal-Projekt hat, wartet besser.
- **Bevy rät selbst ab.** Die [Einführung](https://bevy.org/learn/quick-start/introduction/) nennt fehlende Funktionen und empfiehlt für ein großes Vorhaben Godot.
- **Godot im Browser** kann nur die einfachere Darstellung. C# geht dort nicht.

## Wenn es Rust sein soll
| Weg | Wofür |
|---|---|
| [macroquad](https://macroquad.rs) | kleines 2D-Spiel, wenig Drumherum |
| [Bevy](https://bevy.org) | größtes Umfeld, gut zum Lernen und für Simulationen |
| [Fyrox](https://fyrox.rs) | seit 2026 Version 1.0, mit Editor, kleines Umfeld |
| [godot-rust](https://godot-rust.github.io/book/) | Godot als Editor, einzelne rechenintensive Teile in Rust. Im Browser nur [experimentell](https://godot-rust.github.io/book/toolchain/export-web.html) |

Ein guter Mittelweg: in Godot anfangen und nur das nach Rust verlegen, was nachweislich zu langsam ist.

## Mit Claude arbeiten
- **Version festhalten** und im Steckbrief notieren. Vor dem Schreiben in der Anleitung genau dieser Version nachsehen, denn alte Befehle sind der häufigste Fehler.
- **Godot ohne Fenster:** `godot --headless` startet, prüft und baut. Auf Fehlermeldungen in der Ausgabe achten, nicht nur auf das Ende des Befehls: Skriptfehler melden sich dort laut Erfahrungsberichten nicht zuverlässig.
- **Sehen, was passiert:** `--write-movie` mit `--quit-after` schreibt Bilder einer Szene, die Claude ansehen kann.
- **Tests:** [GdUnit4](https://github.com/godot-gdunit-labs/gdUnit4) (MIT) für Godot, `cargo test` für Rust, die eingebaute Testhilfe bei Unreal.
- **Anbindungen für Godot** kommen aus der Gemeinschaft, eine offizielle gibt es nicht. Für den Anfang reichen Befehle und Bilder. Fremde Anbindungen vorher prüfen, sie dürfen Programme starten.
- **Unreal:** Die Anbindung lauscht nur auf dem eigenen Rechner. Trotzdem erst mit einer Kopie des Projekts ausprobieren, sie ist als experimentell gekennzeichnet.

## Bilder, Töne, Figuren
[Kenney](https://kenney.nl/assets) bietet gemeinfreie Grafiken und Töne (CC0) für den Anfang. Bei allem anderen Lizenz und Herkunft je Stück notieren. Für die ersten Versuche reichen graue Klötze.
