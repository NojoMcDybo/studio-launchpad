---
name: gestaltung
description: Gestaltet Websites, Apps und Oberflächen, vom ersten Look über Farben, Symbole und Animationen bis zum Feinschliff, mit austauschbarem Design-Profil (Voreinstellung Nojo). Nutzen bei neuem Aussehen, Umgestaltung, Vorschau mit Varianten, "mach das schöner", "moderner Look", "mehr Animation", "Liquid Glass", "im Nojo-Design", Diagrammen, Startseiten und Icons. Nicht für reine Textkorrekturen oder unsichtbare Technik.
---

# Gestaltung

**Ziel:** Etwas, das man gern benutzt und das nach diesem Projekt aussieht, nicht nach einer Vorlage.

## Welches Profil?
Der Steckbrief (`docs/PROJEKT.md`) oder der vorhandene Stil des Projekts entscheidet. Steht dort nichts, frag einmal: Nojo-Design, abgewandelt oder ganz eigen?

- **Nojo:** [profile/nojo/profil.md](profile/nojo/profil.md) lesen und die nötigen Dateien ins Projekt kopieren.
- **Abgewandelt:** dieselben Bausteine, andere Werte. Zuerst Akzentfarbe, Rundung und Schrift ändern, das trägt am weitesten.
- **Eigen:** kein Nojo-Baustein, keine Nojo-Farben, auch nicht aus Gewohnheit. Ein eigenes Profil in `docs/DESIGN.md` festhalten: Stimmung in drei Wörtern, Farben mit Bedeutung, Schrift mit Lizenz, Form, Bewegung, was es ausdrücklich nicht sein soll.

Bringt jemand ein eigenes Profil für mehrere Projekte mit, liegt es als Ordner mit einer `profil.md` vor und ersetzt Nojo vollständig.

## Erst zeigen, dann bauen
Bei neuem Aussehen entstehen zuerst **zwei oder drei Varianten auf einer Seite zum Ansehen**, mit echten Inhalten statt Blindtext, in der Größe, in der man sie benutzt. Die Varianten unterscheiden sich in der Idee, nicht nur in der Farbe. Fehlt ein Aufhänger, liefern die Design-Ideen in der [Bibliothek](bibliothek.md) welche; nimm nur, was zum Inhalt passt. Sag dazu, welche du nehmen würdest und warum. Gebaut wird nach der Wahl. Bei kleinen Anpassungen an einem vorhandenen Stil entfällt das.

## Werkzeug folgt Zweck
Frag dich vor jedem Effekt: Wer ist hier, was soll passieren, und hilft der Effekt dabei? Eine Praxis-Seite braucht eine auffindbare Telefonnummer, kein Partikelfeld. Bewegung lenkt den Blick, erklärt einen Zustand oder zeigt, woher etwas kommt. Ein bis zwei besondere Momente pro Ansicht genügen.

Bibliotheken, Diagramme und Bildwerkzeuge mit Einsatzgrenzen stehen in [katalog.md](katalog.md). Mehr Auswahl, mit Lizenz zu jedem Eintrag, hat die [Bibliothek](bibliothek.md): Repos, Vorbilder und Ideen. Beide nur lesen, wenn etwas davon infrage kommt. Was dort „ansehen“ oder „ungeklärt“ heißt, kommt nicht ins Projekt.

## Fest
- **Lesbarkeit:** Text mindestens 4,5 : 1 zum Hintergrund, große Schrift 3 : 1. Nichts nur über Farbe sagen.
- **„Bewegung reduzieren“** wird respektiert und ausprobiert.
- **Bedienbar mit Tastatur und Daumen:** sichtbarer Fokus, Ziele auf dem Handy mindestens 44 × 44 Punkte.
- **Rechte:** Zu jedem Bild, Symbol, Ton und jeder Schrift stehen Herkunft und Lizenz in `docs/HERKUNFT.md`. Keine Apple-Symbole und keine Systemschriften ausliefern. Schriften selbst hosten, nicht von fremden Servern laden.

## Prüfen
Sieh dir das Ergebnis selbst an, bevor du es zeigst: 360, 768, 1280 und 1920 Pixel breit, hell und dunkel, wenn es beides gibt. Für Seiten im Browser führ dabei [seite.js](../pruefen/seite.js) aus; es meldet Überlauf, zu schwachen Kontrast, zu kleine Ziele und fehlende Beschriftungen. Für iPhone-Apps gelten die Simulator-Bilder aus dem Ablauf in `veroeffentlichen`.

Falls vorhanden, helfen beim Feinschliff `design:design-critique`, `design:accessibility-review` und `review-animations`.

## Fertig, wenn
die Person eine Variante gewählt hat, die Ansichten in allen vier Breiten ohne Meldung durchlaufen und das Profil des Projekts notiert ist.
