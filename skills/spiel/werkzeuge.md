# Werkzeuge für Unreal und Godot

Geprüft am 26.12.2026: Lizenz, letzte Änderung und Beschreibung auf GitHub. **Nichts davon ist mitgeliefert oder installiert, und ausprobiert ist es für dieses Launchpad noch nicht.** Vor dem Installieren neu nachsehen, die Person fragen und sagen, was es darf.

Zwei Arten, die man nicht verwechseln sollte: Ein **Skill** ist eine Anleitung, die Claude liest. Eine **Anbindung** lässt Claude den Editor bedienen. Sie darf damit viel, zuerst also mit einer Kopie des Projekts ausprobieren.

## Unreal Engine
| Was | Wofür | Lizenz | Beachten |
|---|---|---|---|
| **[Unreal-Plugin von Epic](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin)**, Empfehlung | offizielle Anbindung: Figuren, Blueprints, Material, Effekte, Kamerafahrten im laufenden Editor | MIT | ab Unreal 5.8, experimentell |
| [unreal-engine-skills](https://github.com/quodsoler/unreal-engine-skills) | 31 Anleitungen für C++ in Unreal | MIT | gegen 5.8 geprüft |
| [VibeUE](https://github.com/kevinpbuckley/VibeUE) | erweitert Epics Anbindung um Landschaft, Bewuchs und Leistungsmessung | MIT | eigener Zweig je Version |
| [ue5-mcp](https://github.com/ibrews/ue5-mcp) | kleinere freie Anbindung | MIT | nur, wenn Epics Weg nicht geht |

**Empfehlung:** mit Epics Plugin anfangen, für eigenes C++ die 31 Anleitungen dazu. VibeUE erst, wenn etwas Bestimmtes fehlt.

Einrichten, nach einem Ja:
1. In Claude Code: `/plugin install unreal-engine-skills-for-claude-code@claude-plugins-official`
2. Im Editor unter Plugins „Unreal MCP“ und „All Toolsets“ einschalten, neu starten. In 5.9 ist das erste schon an.
3. Startet die Anbindung nicht von selbst: in der Konsole des Editors `ModelContextProtocol.StartServer`, danach `ModelContextProtocol.GenerateClientConfig ClaudeCode`.

Sie hat [keine Anmeldung](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-mcp-in-unreal-editor): Jedes Programm auf demselben Rechner kann den Editor bedienen, solange sie läuft. Nie für das Netzwerk freigeben und nach der Arbeit den Editor schließen.

## Godot
Eine offizielle Anbindung gibt es nicht.

| Was | Wofür | Lizenz | Beachten |
|---|---|---|---|
| **[GodotPrompter](https://github.com/jame581/GodotPrompter)**, Empfehlung | 59 Anleitungen für GDScript, Szenen, Oberfläche, Tests | MIT | gegen Godot 4.8 geprüft, läuft bei jedem Sitzungsstart kurz mit |
| **[godot-ai](https://github.com/hi-godot/godot-ai)**, zweite Stufe | Anbindung: Szenen und Skripte ändern, Spiel starten, testen | MIT | ab Godot 4.7, braucht `uv`; kann Programme mit deinen Rechten ausführen |
| [godot-mcp von satelliteoflove](https://github.com/satelliteoflove/godot-mcp) | Eingaben vormachen, Probespiele wiederholen | MIT | kleiner, dafür gut fürs Testen |
| [godot-mcp von Coding-Solo](https://github.com/Coding-Solo/godot-mcp) | einfache Anbindung: starten, Ausgaben lesen | MIT | keine Bilder vom Spiel, seit April 2026 unverändert |

**Empfehlung:** Für den Anfang genügt Godot ohne Anbindung, weil Szenen Textdateien sind und sich per Befehl starten lassen. Dazu GodotPrompter. godot-ai erst, wenn Claude im Editor mitarbeiten soll.

Einrichten, nach einem Ja: `claude plugin marketplace add jame581/skillsmith`, dann `claude plugin install godot-prompter@skillsmith`.

### Bausteine fürs Spiel
| Was | Wofür | Lizenz |
|---|---|---|
| [gdUnit4](https://github.com/godot-gdunit-labs/gdUnit4) | Tests | MIT |
| [GDScript-Formatter](https://github.com/GDQuest/GDScript-formatter), [gdtoolkit](https://github.com/Scony/godot-gdscript-toolkit) | Ordnung im Code | MIT |
| [Phantom Camera](https://github.com/ramokz/phantom-camera) | Kamera, die folgt und weich wechselt | MIT |
| [Dialogue Manager](https://github.com/nathanhoad/godot_dialogue_manager), [Dialogic](https://github.com/dialogic-godot/dialogic) | Gespräche. Der erste schlank, der zweite mit viel Oberfläche | MIT |
| [LimboAI](https://github.com/limbonaut/limboai) | Verhalten von Gegnern | MIT |
| [godot-ci](https://github.com/abarichello/godot-ci) | Bau über GitHub | MIT |

## Für beide
| Was | Wofür | Lizenz | Beachten |
|---|---|---|---|
| [Skills für Spiele](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 82 Anleitungen nach Fächern: Spielgefühl, Level, Kamera, Ton, Gegner | Apache-2.0 | nur die nötigen übernehmen |
| [Blender-Anbindung vom Blender Lab](https://www.blender.org/lab/mcp-server/) | Modelle in Blender mit Claude bearbeiten | dort nachsehen | offiziell, als Connector in der Claude-App |
| [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | freie Anbindung für Blender | GPL-3.0 | benutzen ja, Code nicht ins eigene Spiel übernehmen |
| [ink](https://github.com/inkle/ink), [Yarn Spinner](https://github.com/YarnSpinnerTool/YarnSpinner) | verzweigte Geschichten schreiben | MIT | |

## Andere Studios aus Claude-Agenten
Zum Abschauen, nicht zum Mischen, weil zwei solche Systeme sich in die Quere kommen:

- [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT): 49 Rollen und 75 Skills. Übernommen ist hier nur der Gedanke, ein Spiel so lange als „noch von keinem Menschen gespielt“ zu kennzeichnen, bis es jemand gespielt hat. Hier sind es zwanzig Bereiche, und besetzt werden nur die, die gerade gebraucht werden, weil jede weitere Absprache kostet.
- [ai-game-studio](https://github.com/miandbits/ai-game-studio) (MIT): Übersicht mit Aufgaben, Verbrauch und Freigaben. Von dort stammt die Anregung, zu jeder Aufgabe aufzuschreiben, wann sie fertig ist.

## Nicht nehmen
- [chongdashu/unreal-mcp](https://github.com/chongdashu/unreal-mcp): keine Lizenz, seit April 2025 unverändert, wird aber noch oft empfohlen.
- Alles ohne Lizenz. Offen lesbar heißt nicht erlaubt.
