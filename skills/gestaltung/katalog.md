# Katalog: Bibliotheken und Werkzeuge

Ideen, keine Pflicht. Stand der Angaben: 23.12.2026. Vor dem Einbau Lizenz und aktuelle Version prüfen und die Version festschreiben. Hier steht, wie man die üblichen Werkzeuge einsetzt; die große Auswahl steht in der [Bibliothek](bibliothek.md).

## Was zu welcher Technik passt
| Projekt | Motion | KokonutUI, Bklit UI | Asset-Werkzeuge |
|---|---|---|---|
| Einzelne HTML-Datei | ja, Datei selbst ausliefern | nein, nur als Vorbild | ja |
| Statische Seite mit Bauschritt | ja | nur mit React-Inseln | ja |
| React mit Tailwind und shadcn | ja | ja | ja |
| Baukasten (WordPress, Wix) | nur mit eigenem Code | nein | ja |

Passt etwas nicht, bau das Prinzip mit den vorhandenen Mitteln nach. Nie die Technik eines Projekts für einen Effekt austauschen.

## Bewegung: [Motion](https://motion.dev) (MIT)
Für Federn, Gesten, Übergänge zwischen Ansichten und Dinge, die am Scrollen hängen. Eine Animationsbibliothek pro Projekt. Für einen einzelnen Hover- oder Einblendeffekt reicht CSS. Einzelne Beispiele auf der Motion-Seite gehören zum bezahlten Motion+ und dürfen nicht einfach übernommen werden.

## Fertige Komponenten (nur React)
- [KokonutUI](https://kokonutui.com): animierte Einzelteile. Höchstens zwei bis drei pro Seite und an das Profil angepasst, sonst sieht es nach Vorlage aus. Lizenz je Komponente prüfen, es gibt eine bezahlte Pro-Reihe.
- [Bklit UI](https://bklit.com): animierte Diagramme. Lohnt sich bei Zeitreihen, mit denen man etwas tun soll. Drei Zahlen sind drei Zahlen und kein Diagramm.

## Diagramme ohne React
SVG von Hand oder eine kleine Bibliothek. Dünne Linien, wenige Hilfslinien, direkte Beschriftung statt Legende, Achsen mit Einheit.

## Bilder verfremden (im Browser, die Person bedient sie selbst)
[Grainrad](https://grainrad.com) und [Ladybug](https://app.theladybug.app): Raster-, ASCII- und Druck-Looks für Kopfbilder und Trenner. Nicht für Bilder, auf denen man etwas erkennen muss. Ladybug ist nur für Privates kostenlos, für Kundenarbeit, Verkauf und Firmen braucht es den bezahlten Plan. Grainrad nennt keine Nutzungsregeln, vor einer Veröffentlichung nachfragen. Ergebnis komprimieren, Alternativtext schreiben, Video kurz und stumm mit Standbild.

## Glas im Web
Milchglas aus Unschärfe, halbdurchsichtigem Grund und heller Innenkante. Nur für schwebende Bedienelemente. Ersatz mit deckendem Grund für „Transparenz reduzieren“ und ältere Browser. Kontrast über hellen und dunklen Inhalten prüfen.

## Symbole mit freier Lizenz, wenn das Profil keine hat
[Lucide](https://lucide.dev) (ISC), [Phosphor](https://phosphoricons.com) (MIT). Einen Satz wählen und dabei bleiben.

## Maßstab für gute Bewegung
Bedienelemente reagieren in unter 0,2 Sekunden, große Flächen in unter 0,5. Was man hundertmal am Tag auslöst, bekommt fast keine Bewegung. Dinge wachsen dort, wo man getippt hat. Man kann jede Bewegung unterbrechen.
