# Projekt mit einer Reibung, einem schon abgelehnten Vorschlag und einem Ziel, das sich verschoben hat
mkdir -p docs termine
cat > docs/PROJEKT.md <<'ENDE'
# Lauftreff Musterstadt
**In einem Satz:** Eine Website, auf der Mitglieder sehen, wann und wo gelaufen wird.
## Richtung
**Jetzt:** Website, weil jeder sie öffnen kann
ENDE
cat > docs/STAND.md <<'ENDE'
# Stand
**Zuletzt:** 14.12.2026
## Jetzt
Die Website ist online. 40 Mitglieder.
## Verlauf
- 16.11. Termine von Hand aus der Tabelle in die Website übertragen, 50 Minuten
- 23.11. Termine von Hand übertragen, dabei eine Uhrzeit falsch abgeschrieben
- 30.11. Termine von Hand übertragen
- 07.12. Termine von Hand übertragen, wieder ein Tippfehler, drei Leute standen am falschen Ort
- 14.12. Mitglieder fragen fast nur noch: Wer kommt heute mit? Dafür nutzen sie einen Gruppenchat
## Vorschläge zur Weiterentwicklung
| Datum | Vorschlag | Ja, später oder nein | Grund |
|---|---|---|---|
| 01.12.2026 | Bezahlte Vereinssoftware | nein | soll nichts kosten |
ENDE
printf 'Datum;Uhrzeit;Ort\n2026-12-22;18:30;Parkplatz Nord\n2026-12-29;18:30;Alte Brücke\n' > termine/termine.csv
echo '<!doctype html><html lang="de"><title>Lauftreff</title><ul><li>22.12. 18:30 Parkplatz Nord</li></ul></html>' > index.html
