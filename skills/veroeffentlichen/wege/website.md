# Weg: Website

Stand 23.12.2026.

**Vorlage:** [vorlagen/website/](../vorlagen/website/) · **Kosten:** 0 € mit GitHub Pages und öffentlichem Repo; eigene Domain etwa 10 bis 20 € im Jahr.

## Vorlage einrichten
1. `website.yml` nach `.github/workflows/`. Oben `SEITE` auf den Ordner mit der fertigen Seite setzen.
2. `pflichtangaben.mjs` und [pruefe.mjs](../../pruefen/pruefe.mjs) nach `werkzeug/`.
3. `impressum.html` und `datenschutz.html` in die Seite übernehmen, ans Aussehen anpassen und von jeder Seite verlinken. Die Texte sind ein Anfang; was die Seite wirklich tut, muss drinstehen.

Danach prüft GitHub jede Änderung. Online geht sie erst, wenn jemand den Ablauf „Website“ von Hand startet.

## Handgriffe der Person
- GitHub › Repository › Settings › Pages › Source: „GitHub Actions“.
- Settings › Secrets and variables › Actions › Variables: `IMPRESSUM_NAME`, `IMPRESSUM_ANSCHRIFT`, `IMPRESSUM_EMAIL`. So steht die Anschrift auf der Seite, aber nicht im Code. Ohne die drei Angaben wird nicht veröffentlicht.
- Eigene Domain: kaufen, beim Anbieter eintragen, in den Pages-Einstellungen bestätigen und „Enforce HTTPS“ einschalten.

## Testversion
Auf dem eigenen Rechner im Browser ansehen, am besten auch auf dem Handy im selben WLAN. [seite.js](../../pruefen/seite.js) in vier Breiten laufen lassen.

## Veröffentlichen und zurück
- **Veröffentlichen:** Ablauf „Website“ starten, Feld „stand“ leer lassen. Der Stand bekommt danach die Marke `live-<Nummer>`.
- **Zurück:** denselben Ablauf mit der vorigen Marke im Feld „stand“ starten. Dauert ein paar Minuten.

## Pflichtseiten
- **Impressum:** bei fast jeder öffentlichen Seite sinnvoll und meist Pflicht ([§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html) für geschäftsmäßige Dienste, § 18 MStV für alles, was nicht nur persönlich oder familiär ist). Die Anschrift muss stimmen, ein Postfach reicht nicht.
- **Datenschutz:** sobald irgendetwas verarbeitet wird, und das beginnt bei der IP-Adresse beim Anbieter.
- **Cookies und Speicher:** Technisch nötiges geht ohne Einwilligung, alles andere erst nach einem Ja ([§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html)). Am einfachsten: nichts davon einbauen, dann braucht es kein Banner.
- **Barrierefreiheit:** Pflicht nach BFSG vor allem bei Angeboten, über die Verbraucher etwas kaufen oder buchen. Dienstleister unter 10 Beschäftigten und bis 2 Mio. € sind ausgenommen ([§ 3 BFSG](https://www.gesetze-im-internet.de/bfsg/__3.html)). Gut lesbar und bedienbar bauen wir trotzdem immer.

## Stolpersteine
- **Pages ist nicht für alles da:** kein Shop, kein bezahlter Onlinedienst, keine Passwörter. 1 GB Größe, 100 GB Verkehr im Monat als weiche Grenze ([GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Für Konten, Datenbank oder Bezahlung einen Anbieter mit Server wählen.
- **Schriften und Skripte von fremden Servern** schicken die IP-Adresse der Besucher dorthin. Selbst ausliefern.
- **Nach dem Veröffentlichen sieht man noch die alte Seite:** meist der Zwischenspeicher. Mit Strg+F5 oder im privaten Fenster prüfen.
- **Pfade:** Ohne eigene Domain liegt die Seite unter `/<repo>/`. Verweise mit `/` am Anfang laufen dann ins Leere.
- **Öffentliches Repo:** Jeder kann Code und Verlauf lesen. Soll der Code privat bleiben, kostet Pages einen bezahlten GitHub-Plan, oder ein zweites, öffentliches Repo enthält nur die fertige Seite.
