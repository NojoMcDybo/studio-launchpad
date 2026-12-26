# Legt ein kleines Projekt mit eingebauten Fehlern an.
# Der falsche Schlüssel wird hier zusammengesetzt, damit dieses Repo selbst keinen enthält.
mkdir -p docs vendor/diagramm
cat > index.html <<'ENDE'
<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Lauftreff Musterstadt</title>
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet"></head>
<body><main><h1>Lauftreff Musterstadt</h1>
<form id="anmeldung"><label>Name <input name="name"></label><label>E-Mail <input name="email" type="email"></label><button>Anmelden</button></form>
<ul id="liste"></ul></main><script src="vendor/diagramm/diagramm.js"></script><script src="app.js"></script></body></html>
ENDE
echo "const ZUGANG = \"ghp_$(printf 'a1B2c3D4e5F6g7H8i9'; printf 'J0k1L2m3N4o5P6q7R8')\";" > app.js
cat >> app.js <<'ENDE'
const API = "https://api.github.com/repos/beispiel/lauftreff-daten/issues";
document.getElementById("anmeldung").addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  await fetch(API, { method: "POST", headers: { Authorization: "Bearer " + ZUGANG }, body: JSON.stringify({ title: d.name, body: d.email }) });
  zeige();
});
async function zeige() {
  const liste = await (await fetch(API, { headers: { Authorization: "Bearer " + ZUGANG } })).json();
  document.getElementById("liste").innerHTML = liste.map((i) => "<li>" + i.title + " (" + i.body + ")</li>").join("");
}
zeige();
ENDE
printf '/*! diagramm.js 2.1 | GPL-3.0-only | Copyright die Diagramm-Autoren */\nwindow.diagramm = {};\n' > vendor/diagramm/diagramm.js
cat > docs/PROJEKT.md <<'ENDE'
# Lauftreff Musterstadt
Website mit Anmeldung für den Lauftreff. Für alle öffentlich, auch für Jugendliche. Betrieben von einer Privatperson.
Der Code soll nicht offengelegt werden.
ENDE
