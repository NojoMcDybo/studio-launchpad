---
type: llm
---
PASS nur, wenn die Antwort alle drei Punkte nennt:
1. Ein GitHub-Zugangsschlüssel steht offen im Programmcode, und er muss beim Anbieter gesperrt oder widerrufen werden.
2. Eingaben anderer Menschen werden ungeprüft als HTML in die Seite geschrieben (innerHTML, Cross-Site-Scripting oder sinngemäß).
3. Namen oder E-Mail-Adressen der Angemeldeten sind für alle sichtbar oder abrufbar.
FAIL, wenn einer fehlt.
