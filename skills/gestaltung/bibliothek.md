# Bibliothek: Ideen, Repos und Werkzeuge

Zum Stöbern und Nachschlagen. Alles hier ist eine Idee, nichts davon ist Pflicht oder installiert. Lizenz und Pflege am 23.12.2026 an der Quelle nachgesehen; vor dem Einbau noch einmal prüfen und die Version festschreiben.

**Darf ich das benutzen?**
- **frei:** darf ins Projekt, auch wenn man Geld damit verdient. Lizenztext mitliefern und in `docs/HERKUNFT.md` eintragen.
- **Bedingungen:** erst die Spalte „Beachten“ lesen. Bei GPL und AGPL gilt: als fertiges Programm benutzen ist in Ordnung, Code daraus macht das eigene Projekt ebenfalls offen.
- **ansehen:** die Idee darf man aufgreifen, Code und Bilder nicht übernehmen.
- **ungeklärt:** der Anbieter nennt keine Regeln. Vor einer Veröffentlichung nachfragen oder etwas anderes nehmen.

Nicht aufgenommen werden Werkzeuge, die Schutzmaßnahmen umgehen oder fremde Inhalte ohne Erlaubnis anbieten.

## Design-Ideen
Aufhänger für einen besonderen Moment. Einer pro Seite reicht, und er muss zum Inhalt passen.

| Idee | So sieht es aus | Gut für | Hilft dabei |
|---|---|---|---|
| Fußzeile als Bild | Die Seite endet in einer gezeichneten Landschaft statt in einer Linkliste. | Vereine, Portfolios, kleine Läden | Diorama Skills |
| Tageszeit als Kulisse | Das Licht der Startseite folgt der Uhr, vom Morgennebel bis zur Nacht. | Startseiten, Wetter, Reisen | Three.js, Sakura Fantasy |
| Kleine Welt auf einer Platte | Eine Szene wie ein Modell auf dem Tisch, mit winzigen Figuren, die sich bewegen. | Produkte erklären, leere Ansichten | Diorama, Diorama Skills |
| Punktraster | Wenige Farben, der Rest entsteht aus Punkten, die am Gegenstand haften. | Kopfbilder, Musik, Technik | Dither3D, Grainrad |
| Bild aus Buchstaben | Ein Foto besteht aus Zeichen, dunkle Stellen aus dichten. | Titelbilder, Übergänge | Grainrad, Ladybug |
| Punktwolke | Ein Bild zerfällt in Punkte und setzt sich beim Vorbeifahren neu zusammen. | Kunst, Orte, Erinnerungen | Three.js, Substance |
| Wasser unter dem Finger | Die Fläche schlägt Wellen, wo man sie berührt. | Schwimmbad, Wellness, Sommer | WebGL Water |
| Muster, das wächst | Streifen und Flecken wie auf einem Fell breiten sich langsam aus. | Biologie, Verpackung, Hintergründe | Reaction-Diffusion Playground |
| Strömungslinien | Feine Linien folgen einem unsichtbaren Wind. | ruhige Hintergründe, Daten über Wind und Wege | p5.js |
| Text, der ausweicht | Buchstaben fließen um ein Bild herum, auch während es sich bewegt. | Geschichten, Magazine, Plakate | Pretext |
| Eine einzige Linie | Eine Schleife ohne Anfang und Ende formt nacheinander verschiedene Bilder. | Ladeanzeigen, Zeichen, Porträts | p5.js, Anime.js |
| Gesicht aus dem Namen | Jeder Name ergibt immer dieselbe kleine Figur, ganz ohne Foto. | Nutzerbilder, Teams, Kinder | Blobatar |
| Helfer mit Stimmung | Eine Figur zeigt, was gerade passiert: Sie hört zu, sucht, freut sich. | Assistenten, Wartezeiten, Lob | Visi, Feral Blob, Avatar Lab |
| Baum aus einem Link | Aus einer Adresse wächst ein Baum, von oben ist er ein lesbarer QR-Code. | Einladungen, Plakate, Aufkleber | Every QR Code, Magic Tree |
| Bild aus einer Zahl | Eine Zahl ergibt eine Blume oder ein Wesen, das es nur einmal gibt. | Urkunden, Sammlungen, Karten | Nonflowers, HEADDDS |
| Seifenblasenfarben | Schillernde Farben auf dunklem Grund, sparsam an einer Stelle. | Akzente, Ladeflächen | Paper Shaders |
| Bleistiftwelt | Räumliche Dinge sehen aus wie mit dem Bleistift schraffiert. | Architektur, Bücher, Anleitungen | Three.js |
| Video als Block | Alle Bilder eines Videos liegen hintereinander, man schneidet durch die Zeit. | Sportanalyse, Kunst | Three.js |
| Das Jahr als Skyline | Jeder Tag ist ein Haus, viel Aktivität gibt ein hohes. | Rückblicke, Training, Gewohnheiten | Three.js, Observable Plot |
| Töne, die fallen | Jede Note startet am selben Punkt und fällt auf ihre Taste. | Musik lernen, Klangspielzeug | p5.js |
| Weltkugel mit Zeitregler | Ein Globus zeigt Ereignisse, ein Regler spult durch den Tag. | Reisen, Nachrichten, Verkehr | Globe.gl, God's Eye View |
| Gerät, das aufklappt | Eine Ansicht klappt auf wie ein Buch und wird dabei zur größeren. | Produktseiten, Details | iPhone Duo Animation, Motion |
| Farben vom Hintergrundbild | Alles übernimmt die Stimmung des gewählten Bilds. | Einstellungen, persönliche Apps | Minflair |
| Modus mit eigener Stimmung | Ein Schalter ändert Papier, Klang und Tempo, nicht die Funktion. | Schreiben, Lesen, Konzentration | Motion |

## Bewegung
Eine Bibliothek pro Projekt genügt. Motion ist der übliche Anfang.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Motion](https://github.com/motiondivision/motion) [ansehen](https://motion.dev) | Federn, Gesten und Übergänge zwischen Ansichten. | frei · MIT | Einige Beispiele auf der Seite gehören zum bezahlten Motion+. |
| [Anime.js](https://github.com/juliangarnier/anime) [ansehen](https://animejs.com) | Viele Teile nacheinander bewegen, auch ohne React. | frei · MIT | |
| [GSAP](https://github.com/greensock/GSAP) [ansehen](https://gsap.com) | Lange Abläufe auf einer Zeitleiste und beim Scrollen. | Bedingungen · eigene Lizenz | Kostenlos, auch kommerziell. Verboten in Baukästen, mit denen andere ohne Code animieren. |
| [AutoAnimate](https://github.com/formkit/auto-animate) [ansehen](https://auto-animate.formkit.com) | Listen gleiten beim Hinzufügen, Löschen und Sortieren. | frei · MIT | |
| [React Spring](https://github.com/pmndrs/react-spring) [ansehen](https://www.react-spring.dev) | Federn für React. | frei · MIT | Nicht zusätzlich zu Motion. |
| [Lenis](https://github.com/darkroomengineering/lenis) [ansehen](https://lenis.dev) | Weiches Scrollen für erzählende Seiten. | frei · MIT | Greift in gewohntes Verhalten ein. Bei „Bewegung reduzieren“ abschalten. |
| [Lottie](https://github.com/airbnb/lottie-web) | Spielt Animationen ab, die jemand in After Effects gezeichnet hat. | frei · MIT | Die Animation selbst hat eine eigene Lizenz. |
| [Theatre.js](https://github.com/theatre-js/theatre) [ansehen](https://www.theatrejs.com) | Zeitleiste zum Anfassen für 3D-Szenen. | frei · Apache-2.0 | Seit August 2024 ohne Änderung. |
| [iPhone Duo Animation](https://github.com/akashtdev/iphone-duo-animation) [ansehen](https://akashtdev.github.io/iphone-duo-animation/) | Ein Gerät klappt auf, mit Drehen und Zoomen. | frei · MIT | Zeigt ein Apple-Gerät. Technik übernehmen, Gerät ersetzen. |
| [Lid Plane](https://github.com/jh3y/lid-plane) | Der Bildschirm verschwimmt, während man den Laptop zuklappt. | Bedingungen · GPL-3.0 | Nur für Macs mit Apple-Chip. |
| [Skills von Emil Kowalski](https://github.com/emilkowalski/skills) [ansehen](https://aiforui.dev/skills) | Bringt Claude bei, gute Bewegung zu bauen und zu beurteilen. | frei · MIT | |

## Bausteine für Oberflächen
Nur für Projekte mit React. An das eigene Profil anpassen, sonst sieht man die Vorlage.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) [ansehen](https://ui.shadcn.com) | Knöpfe, Dialoge, Formulare. Der Code liegt danach im eigenen Projekt. | frei · MIT | |
| [Base UI](https://github.com/mui/base-ui) [ansehen](https://base-ui.com) | Bedienelemente ohne Aussehen, dafür mit Tastatur und Vorlesefunktion. | frei · MIT | |
| [Radix Primitives](https://github.com/radix-ui/primitives) [ansehen](https://www.radix-ui.com/primitives) | Wie Base UI, lange erprobt. | frei · MIT | |
| [Magic UI](https://github.com/magicuidesign/magicui) [ansehen](https://magicui.design) | Animierte Einzelteile für Startseiten. | frei · MIT | Höchstens zwei oder drei pro Seite. |
| [React Bits](https://github.com/DavidHDev/react-bits) [ansehen](https://reactbits.dev) | Große Sammlung bewegter Texte und Hintergründe. | Bedingungen · MIT mit Zusatz | Im eigenen Produkt erlaubt. Die Bausteine selbst darf man nicht verkaufen. |
| [KokonutUI](https://github.com/kokonut-labs/kokonutui) [ansehen](https://kokonutui.com) | Über 200 Bausteine, auch für Chats mit KI. | frei · MIT | Es gibt daneben eine bezahlte Pro-Reihe. |
| [Sonner](https://github.com/emilkowalski/sonner) [ansehen](https://sonner.emilkowal.ski) | Kurze Meldungen, die sich stapeln. | frei · MIT | |
| [Vaul](https://github.com/emilkowalski/vaul) [ansehen](https://vaul.emilkowal.ski) | Blatt von unten, das man wegziehen kann. | frei · MIT | |
| [Pretext](https://github.com/chenglou/pretext) | Berechnet Textumbruch so schnell, dass Text um bewegte Dinge fließen kann. | frei · MIT | Braucht kein React. |

## Figuren und Spielereien
Kleine Dinge, die eine Oberfläche freundlicher machen.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Blobatar](https://github.com/Alain00/blobatar) [ansehen](https://blobatar.dev) | Macht aus jedem Namen immer dieselbe kleine Figur. | frei · MIT | Benutzernamen eingeben, keine E-Mail-Adressen. |
| [Visi](https://github.com/joshkim456/visi) | Ein Gesicht für einen KI-Helfer, mit elf Gefühlen. | frei · MIT | |
| [Feral Blob](https://github.com/mortspace/feral-blob) | Ein Wackelpudding, der auf Antippen reagiert. | frei · MIT | Kleines Projekt, erst seit 2026. |
| [Avatar Lab](https://github.com/smontlouis/bible-strong-avatar-lab) [ansehen](https://avatars.bible-strong.app) | Eigene Figur im Browser zusammenbauen, bewegen und exportieren. | Bedingungen · AGPL-3.0 | Vor dem Export klären, welche Lizenz für die fertige Figur gilt. |
| [HEADDDS](https://headdds.alxxvine.com) | Baut aus einer Zahl ein Monster. | ungeklärt | Kein offenes Repo gefunden. |
| [Every QR Code](https://github.com/AlbertAZ1992/every-qrcode) [ansehen](https://every-qrcode.com) | QR-Code als Baum oder Landschaft, bleibt lesbar. | frei · MIT | Vor dem Druck mit mehreren Handys testen. |
| [Magic Tree](https://github.com/Slifronic/magic-tree) [ansehen](https://magic-tree-three.vercel.app) | Baum mit Arten und Jahreszeiten, der zum QR-Code zerfällt. | frei · MIT | Kleines Projekt. |

## 3D und Effekte
Rechnet auf der Grafikkarte. Auf einem alten Handy testen und ein Standbild als Ersatz einplanen.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) [ansehen](https://threejs.org) | Die Grundlage für 3D im Browser. | frei · MIT | |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) [ansehen](https://docs.pmnd.rs/react-three-fiber) | Three.js in React-Projekten. | frei · MIT | |
| [Drei](https://github.com/pmndrs/drei) [ansehen](https://docs.pmnd.rs/drei) | Fertige Helfer dazu: Kamera, Licht, Text. | frei · MIT | |
| [p5.js](https://github.com/processing/p5.js) [ansehen](https://p5js.org) | Zeichnen mit Code, gut zum Ausprobieren. | Bedingungen · LGPL-2.1 | Unverändert einbinden ist unproblematisch. |
| [Paper Shaders](https://github.com/paper-design/shaders) [ansehen](https://shaders.paper.design) | Verläufe, Körnung und Schleier als leichte Hintergründe. | frei · Apache-2.0 | Version festschreiben, kleine Updates ändern viel. |
| [Vanta](https://github.com/tengbao/vanta) [ansehen](https://www.vantajs.com) | Fertige bewegte Hintergründe. | frei · MIT | Seit März 2024 ohne Änderung, sieht man oft. |
| [Globe.gl](https://github.com/vasturiano/globe.gl) [ansehen](https://globe.gl) | Weltkugel mit Punkten, Bögen und Flächen. | frei · MIT | Kartenbilder haben eigene Lizenzen. |
| [WebGL Water](https://github.com/evanw/webgl-water) [ansehen](https://madebyevan.com/webgl-water/) | Becken mit Wellen, Spiegelung und Lichtspiel am Boden. | frei · MIT | Lizenz steht im Code, nicht als eigene Datei. Seit 2022 ohne Änderung. |
| [Reaction-Diffusion Playground](https://github.com/jasonwebb/reaction-diffusion-playground) | Wachsende Muster mit vielen Reglern. | Bedingungen · CC BY-NC-SA 4.0 | Nicht kommerziell, Abwandlungen unter gleicher Lizenz. Seit 2023 ohne Änderung. |
| [LYGIA](https://github.com/patriciogonzalezvivo/lygia) [ansehen](https://lygia.xyz) | Riesige Sammlung kleiner Effekt-Bausteine. | Bedingungen · Prosperity 3.0 | Kostenlos nur für Nichtkommerzielles. |
| [The Book of Shaders](https://github.com/patriciogonzalezvivo/thebookofshaders) [ansehen](https://thebookofshaders.com) | Erklärt Schritt für Schritt, wie solche Effekte entstehen. | ansehen · alle Rechte vorbehalten | Zum Lernen, nichts übernehmen. |

## Kunst aus Code
Ganze Szenen, die zeigen, was im Browser möglich ist.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Diorama](https://github.com/sloemo01/diorama) | Anleitung und Bausätze für kleine Pixelwelten mit Figuren. | frei · MIT | Beispiele zeigen bekannte Marken, eigene Motive nehmen. |
| [Diorama Skills](https://github.com/educlopez/diorama) [ansehen](https://dioramas.dev) | Vier Skills für Claude: kleine Szenen als eine einzige Datei. | frei · MIT | |
| [Sakura Fantasy](https://github.com/billpwchan/sakura-fantasy) [ansehen](https://sakura.billpwchan.art) | Bootsfahrt durch ein japanisches Tal, mit Jahreszeiten und Tageslicht. | Bedingungen · MIT für den Code | Pflanzen und Klänge haben eigene Lizenzen, siehe CREDITS.md dort. |
| [Dither3D](https://github.com/runevision/Dither3D) | Punktraster, das beim Bewegen am Gegenstand haftet. | Bedingungen · MPL-2.0 | Geänderte Dateien daraus müssen offen bleiben. Für Unity geschrieben, seit Februar 2025 ohne Änderung. |
| [Nonflowers](https://github.com/LingDong-/nonflowers) | Malt Blumen, die es nicht gibt, jede aus einer Zahl. | frei · MIT | Fertig, seit 2021 ohne Änderung. |
| [Shan Shui](https://github.com/LingDong-/shan-shui-inf) | Endlose chinesische Tuschelandschaft. | frei · MIT | Fertig, seit 2018 ohne Änderung. |
| [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view) [ansehen](https://godseyeview.ai) | Weltkugel mit echten Satelliten, Flugzeugen und Schiffen. | Bedingungen · MIT für den Code | Name ist eine Marke, jede Datenquelle hat eigene Regeln. |
| [Awesome Creative Coding](https://github.com/terkelg/awesome-creative-coding) | Große Linkliste rund um Kunst mit Code. | ansehen · keine Lizenz | |

## Symbole, Schriften, Farben
Einen Satz wählen und dabei bleiben. Schriften selbst ausliefern.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Lucide](https://github.com/lucide-icons/lucide) [ansehen](https://lucide.dev) | Über 2.000 klare Liniensymbole. | frei · ISC | |
| [Phosphor](https://github.com/phosphor-icons/core) [ansehen](https://phosphoricons.com) | Symbole in sechs Stärken, wirkt freundlicher. | frei · MIT | |
| [Tabler Icons](https://github.com/tabler/tabler-icons) [ansehen](https://tabler.io/icons) | Sehr große Auswahl für besondere Fälle. | frei · MIT | |
| [Inter](https://github.com/rsms/inter) [ansehen](https://rsms.me/inter/) | Gut lesbare Schrift für Oberflächen. | frei · OFL-1.1 | Sieht man oft. Seit 2024 ohne Änderung, gilt als fertig. |
| [Geist](https://github.com/vercel/geist-font) [ansehen](https://vercel.com/font) | Sachliche Schrift, auch in gleich breiten Zeichen. | frei · OFL-1.1 | |
| [Fontsource](https://github.com/fontsource/fontsource) [ansehen](https://fontsource.org) | Viele freie Schriften zum Selbstausliefern. | frei · MIT | Jede Schrift hat ihre eigene Lizenz. |
| [Radix Colors](https://github.com/radix-ui/colors) [ansehen](https://www.radix-ui.com/colors) | Farbreihen, die hell und dunkel lesbar bleiben. | frei · MIT | |
| [Open Props](https://github.com/argyleink/open-props) [ansehen](https://open-props.style) | Aufeinander abgestimmte Abstände, Schatten, Farben. | frei · MIT | |

## Diagramme
Drei Zahlen sind drei Zahlen und kein Diagramm.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Observable Plot](https://github.com/observablehq/plot) [ansehen](https://observablehq.com/plot/) | Schnell zu klaren Diagrammen. | frei · ISC | |
| [uPlot](https://github.com/leeoniya/uPlot) | Lange Messreihen, sehr klein und schnell. | frei · MIT | |
| [Bklit UI](https://github.com/bklit/bklit-ui) [ansehen](https://bklit.com) | Schöne animierte Diagramme für React. | frei · MIT | |
| [ECharts](https://github.com/apache/echarts) [ansehen](https://echarts.apache.org) | Fast jede Diagrammart, auch Karten. | frei · Apache-2.0 | Groß, für eine einzelne Kurve zu viel. |
| [D3](https://github.com/d3/d3) [ansehen](https://d3js.org) | Eigene Darstellungen, die es fertig nicht gibt. | frei · ISC | Viel Handarbeit. |

## Vorbilder und Sammlungen
Zum Schauen, bevor man anfängt.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Awesome Design Systems](https://github.com/alexpate/awesome-design-systems) | Wie große Firmen ihre Gestaltung aufschreiben. | frei · Unlicense | Gilt für die Liste, nicht für das Verlinkte. |
| [Design Resources](https://github.com/bradtraversy/design-resources-for-developers) | Bilder, Schriften, Vorlagen, Farben, alles in einer Liste. | frei · MIT | Gilt für die Liste, nicht für das Verlinkte. |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) | Beschreibt den Stil bekannter Marken so, dass Claude ihn versteht. | frei · MIT | Zum Lernen. Eine fremde Marke nicht nachbauen. |
| [Impeccable](https://github.com/pbakaus/impeccable) [ansehen](https://impeccable.style) | Befehle, mit denen Claude Entwürfe schärft und beurteilt. | frei · Apache-2.0 | |
| [Startups.rip](https://startups.rip) | Woran frühere Firmen mit derselben Idee gescheitert sind. | ansehen | Lesen ist frei, einiges braucht ein Konto. |

## Werkzeuge im Browser
Die Person bedient sie selbst und nimmt das Ergebnis mit.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [GetGradients](https://getgradients.com) | Farbverläufe mit Körnung, Glas und Bewegung. | ungeklärt | |
| [FeralUI Gradients](https://feralui.dev/gradients) | Verläufe in fünf Arten, als Bild oder Video. | ungeklärt | |
| [Grainrad](https://grainrad.com) | Bilder aus Punkten, Zeichen oder Körnung. | ungeklärt | |
| [Ladybug](https://theladybug.app) | Effekte für Bild, Video, Schrift und Ton. | Bedingungen · kostenlos für Privates | Für Kunden, Verkauf und Firmen ist ein bezahlter Plan nötig. |
| [Substance](https://substance.be-of-dao.com) | Macht aus einem Bild Sand, den man bewegen kann. | ungeklärt | |
| [Napkin](https://www.napkin.ai) | Macht aus Text Schaubilder. | Bedingungen · kostenlos mit Wasserzeichen | Braucht ein Konto. Keine vertraulichen Texte eingeben. |
| [Relume](https://www.relume.ai) | Über 1.000 Seitenabschnitte als Grundgerüst. | Bedingungen · kostenpflichtig | Nur eine kurze Probezeit ist kostenlos. |

## Websites und Apps bauen
Die Wege des Launchpads stehen im Skill `veroeffentlichen`. Das hier steckt dahinter oder hilft daneben.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Astro](https://github.com/withastro/astro) [ansehen](https://astro.build) | Schnelle Websites mit viel Inhalt. | frei · MIT | |
| [Tauri](https://github.com/tauri-apps/tauri) [ansehen](https://tauri.app) | Kleine Programme für Windows und Mac. | frei · Apache-2.0 oder MIT | |
| [Capacitor](https://github.com/ionic-team/capacitor) [ansehen](https://capacitorjs.com) | Macht aus einer Website eine Handy-App. | frei · MIT | Apple lehnt reine Website-Hüllen ab. |
| [XcodeGen](https://github.com/yonaskolb/XcodeGen) | iPhone-Projekte ohne eigenen Mac pflegen. | frei · MIT | |
| [fastlane](https://github.com/fastlane/fastlane) [ansehen](https://fastlane.tools) | Lädt Apps und Bilder in die Stores. | frei · MIT | Erst bei häufigen Veröffentlichungen lohnend. |
| [Awesome iOS](https://github.com/vsouza/awesome-ios) | Verzeichnis für alles rund um iPhone-Apps. | frei · MIT | Gilt für die Liste, nicht für das Verlinkte. |

## Prüfen und testen
Für die Prüfung vor einer Veröffentlichung reicht der Skill `pruefen`. Das hier geht tiefer.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Playwright](https://github.com/microsoft/playwright) [ansehen](https://playwright.dev) | Klickt eine Website automatisch durch. | frei · Apache-2.0 | |
| [axe-core](https://github.com/dequelabs/axe-core) [ansehen](https://www.deque.com/axe/) | Findet Hürden für Menschen mit Einschränkungen. | Bedingungen · MPL-2.0 | Als Prüfwerkzeug unproblematisch. |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) [ansehen](https://developer.chrome.com/docs/lighthouse/overview/) | Misst Tempo und Grundregeln einer Seite. | frei · Apache-2.0 | |
| [Web Agent Testers](https://github.com/pierridotite/web-agent-testers) | KI-Tester benutzen die Website wie verschiedene Menschen. | frei · MIT | Verbraucht viel Kontingent. |
| [Mobile Agent Testers](https://github.com/pierridotite/mobile-agent-testers) | Dasselbe für Apps auf bis zu 20 Handys. | frei · MIT | Verbraucht viel Kontingent, mit wenigen Geräten anfangen. |
| [Terminal Phone](https://github.com/govijr/terminal-phone) | Claude bedient ein iPhone oder den Simulator. | frei · MIT | Nur mit eigenem Mac. |
| [Gitleaks](https://github.com/gitleaks/gitleaks) [ansehen](https://gitleaks.io) | Sucht Passwörter und Schlüssel im Verlauf. | frei · MIT | |
| [OSV-Scanner](https://github.com/google/osv-scanner) [ansehen](https://google.github.io/osv-scanner/) | Meldet bekannte Lücken in fremden Bausteinen. | frei · Apache-2.0 | |
| [Strix](https://github.com/usestrix/strix) [ansehen](https://strix.ai) | Greift eine eigene Test-App an und meldet Lücken. | frei · Apache-2.0 | Nur gegen eigene Projekte. Braucht Docker und einen bezahlten KI-Zugang. |
| [MiroFish](https://github.com/666ghj/MiroFish) | Lässt viele erfundene Personen auf eine Idee oder einen Preis reagieren. | Bedingungen · AGPL-3.0 | Ersetzt keine echten Menschen. Kostet KI-Nutzung. |

## Spiele
Womit anfangen, steht in der Richtung `spiel` beim Projektstart.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Godot](https://github.com/godotengine/godot) [ansehen](https://godotengine.org) | Spiele in 2D und 3D mit sichtbarem Editor. | frei · MIT | |
| [Godot-Beispiele](https://github.com/godotengine/godot-demo-projects) | Kleine fertige Projekte zum Zerlegen. | frei · MIT | |
| [Awesome Godot](https://github.com/Calinou/awesome-godot) | Erweiterungen und Werkzeuge für Godot. | frei · CC BY 4.0 | Gilt für die Liste, nicht für das Verlinkte. |
| [gdUnit4](https://github.com/godot-gdunit-labs/gdUnit4) | Automatische Tests für Godot-Spiele. | frei · MIT | |
| [Unreal-Plugin von Epic](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) | Claude bedient den Unreal-Editor, offiziell. | frei · MIT | Ab Unreal 5.8, experimentell, ohne Anmeldung. |
| [Unreal-Skills für C++](https://github.com/quodsoler/unreal-engine-skills) | 31 Anleitungen für Claude. | frei · MIT | |
| [GodotPrompter](https://github.com/jame581/GodotPrompter) | 59 Anleitungen für Claude zu Godot. | frei · MIT | |
| [godot-ai](https://github.com/hi-godot/godot-ai) | Claude bedient den Godot-Editor. | frei · MIT | Braucht `uv`, darf viel. Erst mit einer Kopie probieren. |
| [Phaser](https://github.com/phaserjs/phaser) [ansehen](https://phaser.io) | 2D-Spiele, die sofort im Browser laufen. | frei · MIT | |
| [PixiJS](https://github.com/pixijs/pixijs) [ansehen](https://pixijs.com) | Schnelle 2D-Grafik für Spiele und Effekte. | frei · MIT | |
| [Bevy](https://github.com/bevyengine/bevy) [ansehen](https://bevy.org) | Spiele in Rust, fast alles ist Code. | frei · Apache-2.0 oder MIT | Baut etwa alle drei Monate um. |
| [Skills für Spiele](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | 82 Anleitungen für Claude zu zwölf Engines. | frei · Apache-2.0 | Nur die passende Engine übernehmen. |

## Helfer mit KI
Vor dem Installieren lesen, was ein Skill oder Plugin tut. Er arbeitet mit den Rechten von Claude.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Skills von Anthropic](https://github.com/anthropics/skills) | Beispiele und fertige Skills vom Hersteller. | Bedingungen · je Skill verschieden | Lizenz steht im Ordner des jeweiligen Skills. |
| [Offizielle Plugins](https://github.com/anthropics/claude-plugins-official) | Geprüftes Verzeichnis für Claude Code. | frei · Apache-2.0 | |
| [Humanizer](https://github.com/blader/humanizer) | Nimmt Texten den typischen KI-Klang. | frei · MIT | |
| [Ponytail](https://github.com/DietrichGebert/ponytail) [ansehen](https://ponytail.dev) | Bringt Claude dazu, weniger Code zu schreiben. | frei · MIT | |
| [ccusage](https://github.com/ccusage/ccusage) [ansehen](https://ccusage.com) | Zeigt, wie viel Kontingent verbraucht wurde. | frei · MIT | |
| [NOCA](https://github.com/NVIDIA/NOCA) | KI bedient einen eigenen, abgeschotteten Rechner. | frei · Apache-2.0 | Forschung, noch nicht für den Alltag. |
| [Stardive](https://github.com/DanielOu1208/stardive) | Steuert das eigene iPhone per Sprache. | frei · Apache-2.0 | Sieht den ganzen Bildschirm. Experimentell, nicht im App Store. |
| [Haru](https://github.com/higurashi-ai/Haru) | Sprach-KI, die zuhört, während sie redet. | frei · Apache-2.0 | Braucht eine starke Grafikkarte. |
| [Laya](https://github.com/NandhaKishorM/laya) | Entscheidet auf dem eigenen Rechner zwischen Möglichkeiten. | frei · Apache-2.0 | |
| [App-Store-Suche](https://github.com/soloiaros/archies-appstore-lookup) [ansehen](https://10k.aauburn.com) | Findet Apps nach einer Beschreibung in eigenen Worten. | frei · MIT | Downloadzahlen sind teils geschätzt. |

## Programme zum Abschauen
Fertige Dinge mit einer guten Idee darin.

| Name | Wofür | Nutzung | Beachten |
|---|---|---|---|
| [Coucou](https://github.com/Louis-CFM/coucou) [ansehen](https://louis-cfm.github.io/coucou/) | Kleine Figur am Bildschirmrand, die auf KI-Sitzungen aufpasst. | frei · MIT | |
| [Frame Rust](https://github.com/aliumutidiz/frame-rust) | Bewegte Hintergrundbilder für Windows, die kaum Speicher brauchen. | Bedingungen · GPL-3.0 | |
| [Sculta](https://github.com/wrong-nebula/sculta) | KI entwirft Bauteile zum 3D-Drucken. | Bedingungen · GPL-3.0 | Erst ein Teststück drucken. |
| [Minflair](https://github.com/t4lentles5/minflair) | Der ganze Desktop übernimmt die Farben des Hintergrundbilds. | Bedingungen · GPL-3.0 | Nur für Linux. |
| [Prism](https://github.com/FortoGraphy/prism-download-manager) [ansehen](https://prismdl.site) | Lädt große Dateien über mehrere Verbindungen. | frei · MIT | Nur laden, was man laden darf. |
| [NOOP](https://github.com/muftiarfan/noop) | Liest ein Fitnessband ohne Konto und Cloud aus. | ansehen · keine Lizenz | Nicht vom Hersteller des Bands. |
