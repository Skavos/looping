# CLAUDE.md – Looping

Persönliches Motorradspiel (Android-PWA, GitHub Pages) für **einen** Nutzer. Oberfläche deutsch, Code und Kommentare englisch, Commits deutsch. Bedienung und Befehle: `README.md`.

## Vor jeder Änderung: lohnt sie sich?
Gilt für jede Änderung an der App, auch wenn der Nutzer sie selbst vorschlägt, und für eigene Vorschläge. „Never change a running system“: Was läuft, bleibt, wenn der Nutzen nicht klar größer ist. Vor dem Bauen prüfen:
1. **Zweck:** Hilft sie dem, wofür die App da ist, oder schadet sie ihm?
2. **Risiko:** Was könnte dabei kaputtgehen (Daten, Bedienung, Offline, Updates)?
3. **Aufwand:** Lohnt sie sich, obwohl die App dadurch komplexer wird? Geht es einfacher oder ganz ohne?

Spricht etwas dagegen: erst kurz und ehrlich sagen und eine Empfehlung geben, dann den Nutzer entscheiden lassen. Spricht nichts dagegen: einfach machen, ohne Rückfrage.

## Mit dem Nutzer abgestimmt
- **Mechanik wie Bike Race**, nicht wie Hill Climb Racing. Das Fahrgefühl (Flugzeit, Schwerkraft, Drehung) geht vor allem anderen.
- **Steuerung:** Neigen, links Bremse, rechts Gas. Knöpfe zum Lehnen nur, wenn der Sensor schweigt oder in den Einstellungen gewählt.
- **Die Strecke ist eine Linie**, nie eine gefüllte Fläche. Sonst passen die Geist-Fahrzeuge nicht, die nur mit den Rädern aufliegen.
- **Fahrzeuge:** Super = schneller, dreht schneller, Geist. Akrobat = dreht schneller. Geist = nur Geist. Ninja = dreht schneller und Geist. Kein Zombie. Die übrigen haben je eine eigene Fähigkeit, die in einem Satz in der Garage steht (`note`) und bei der ersten Fahrt einmal als Hinweis kommt.
- **Designs statt Farbkasten:** Jedes Fahrzeug hat vier fertige, passende Designs zum Antippen (`designs.js`). Keine Wahl von Lack, Felgen oder Mustern.
- **Ruhig beim Fahren:** Nur die Räder drehen sich. Animationen nur in der Oberfläche, wenn man etwas geschafft hat.
- **Endlos** (auf Wunsch, `endless.js`): extrem abwechslungsreich, mit wiederkehrenden Passagen, Abgründen, bei denen man die Landung nicht sieht, Dunkelheit und Höhlen mit Decke. Keine erkennbaren Bausteine: Alle Maße werden gewürfelt, Abschnitte gehen ineinander über. Nach einem Sturz geht es am letzten Abschnitt weiter, drei Leben, jede neue Welt bringt eins zurück. Zählt nur Meter, keine Sterne.
- **Pause** hält alles an, danach drei, zwei, eins. Einstellungen gibt es auch in der Pause und bei den Strecken.
- Das Spiel steht im Vordergrund: wenig Text, alltägliche Wörter, Gleiches sieht gleich aus. Eine gelbe Hauptaktion pro Seite.
- Wörter: Ziel = Zeit für 3 Sterne, Beste = eigene Bestzeit, Gegner = Geist auf der Strecke.

## Technik
- Reines JavaScript, planck.js, Canvas, esbuild. Keine weiteren Abhängigkeiten ohne Grund.
- Physik läuft fest mit 120 Schritten je Sekunde, unabhängig vom Bild.
- **Flüssig auf dem Handy:** Beim Fahren werden nur fertige Bilder kopiert (`stamp` in `bikeart.js`, `ready` in `view.js`) und wenige Linien gezogen, rund 25 Zeichenbefehle je Bild. Neues immer vorab malen. Ist das Handy zu langsam, wird das Bild zwischen zwei Fahrten gröber (`ease`).
- **Endlos bleibt schaffbar:** Jede neue Art in `KINDS` mit `tools/endless.mjs` prüfen, danach `tools/journey.mjs`; „STUCK“ darf nicht vorkommen. Boden wird stückweise gelegt und geräumt (`sync` in `sim.js`), die nächste Welt nebenbei gemalt (`making` in `view.js`), sonst ruckelt es.
- **Wischen in Listen:** Hochkant ist das Bild gedreht, dann rollt der Browser keine Listen. Das macht `slide.js`; neue Listen und Fenster dort anmelden.
- **Neigen:** Gezählt wird der Winkel, um den man das Handy wie ein Lenkrad dreht, egal wie schräg man es hält (`input.js`). Volle Lage bei 36, 50 oder 62 Grad (Stark, Normal, Sanft); auf Wunsch zweimal ruhiger gemacht, 22 und 42 Grad waren zu empfindlich.
- `localStorage`-Schlüssel `looping` und die Codes `LOOP1` und `LOOPING1` nie ändern. Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.
- `id` der Strecken nie ändern, daran hängen die Bestzeiten. Neue Welten nur hinten anfügen, eigene Strecken merken sich die Nummer der Welt. Auch Form und Höhe fertiger Strecken bleiben, sonst passen aufgezeichnete Fahrten nicht mehr.
- Vor jedem Commit: `npm test`, `npm run build:pages`. Nach Änderungen an Strecken oder Physik auch `tools/check.mjs`.
