# Looping

Motorradspiel fürs Handy: Gas geben, neigen, springen, Bestzeiten schlagen. Läuft im Browser und lässt sich als App installieren.

**Spielen:** https://skavos.github.io/looping/

## Steuerung

| | Handy | Computer |
|---|---|---|
| Gas | rechte Hälfte halten | Pfeil hoch |
| Bremse, rückwärts | linke Hälfte halten | Pfeil runter |
| Lehnen und drehen | Handy neigen | Pfeil links, rechts |

Pause: Knopf oben links, Zurück-Geste oder Escape.

Antwortet der Neigungssensor nicht, erscheinen Knöpfe. Wer lieber mit Knöpfen fährt, stellt das in den Einstellungen um.

## Installieren (Android)

Link in Chrome öffnen, Menü oben rechts, „App installieren“. Danach startet das Spiel im Vollbild, quer und ohne Internet.

## Was es gibt

- Endlos: eine Strecke, die beim Fahren immer neu entsteht, mit Klippen, Skischanzen, Riesentreppen, brechenden Wellen, Dächern, Tierumrissen, Höhlen, Dunkelheit, Abgründen, zwei Wegen, Stürzen durch Kreise und ruhigen Stücken. Durch einen Goldrahmen fährt man ins nächste Gemälde. Sehr selten ist am Himmel etwas zu entdecken, weit draußen wird die Welt zum Riss. Es geht genauso viel hoch wie runter, und es wird schwerer, je weiter man kommt. Drei Leben, es zählen die Meter. Schwere Wege über dem leichten bringen ein Leben extra. Dieselbe Strecke lässt sich gegen die eigene Fahrt noch einmal fahren. Wer aufhört, fährt später dort weiter, bis das letzte Leben weg ist
- Fortschritt: Marken, Rekorde und Entdeckungen in Endlos, alles auf einen Blick hinter dem Sternezähler auf dem Start
- 95 Strecken in 19 Gemälden, von Hokusais Welle bis zu van Goghs Weizenfeld. Darunter drei Welten mit gezeichneten Strecken: Kehren, Türme, Schächte, Kreise und Spitzen, die der Fahrer nicht berühren darf. Je drei Sterne nach Zeit
- Jedes Fahrzeug hat auf jeder Strecke eigene Ziele, Sterne, eine Bestzeit und einen Gegner im gleichen Fahrzeug, in Endlos eine eigene Bestweite
- 20 Fahrzeuge von 100 bis 350 PS mit eigenen Fähigkeiten, freigeschaltet durch Sterne, jedes nach einem echten Vorbild und mit vier fertigen Designs
- Musik vom Orchester, zu jedem Gemälde ein eigenes Stück, im Menü die Promenade aus „Bilder einer Ausstellung“. Wer mag, stellt auf moderne Songs um. Dazu ein aufgenommener Motor, alles einzeln abschaltbar
- Eis in den Schneebergen: kaum Halt, es zählt der Schwung
- Editor für eigene Strecken: mit dem Finger zeichnen, dazu fertige Teile wie Sprung, Looping, Wippe und Kreise. Teilen per Code
- Spielstand auf dem Gerät, Umzug über „Spielstand kopieren“ in den Einstellungen
- Ist Klarheit im selben Browser mit Nextcloud verbunden, kommt der Spielstand von selbst als Datei dorthin (`src/cloud.js`). Zurück geht es nur von Hand: „Spielstand einfügen“, „Datei laden“

## Entwickeln

```
npm ci
npm test             # Strecken fahrbar, Zeiten, Codes, Spielstand
npm run build        # eine einzelne Seite in dist/index.html
npm run build:pages  # dazu Symbole, Manifest und Offline-Start
```

Jeder Push auf `main` testet und veröffentlicht über GitHub Actions.

- **Zeiten für Sterne** stehen in `src/times.js`, je Strecke `[3 Sterne, 2 Sterne]` in Sekunden. Einfach ändern.
- **Fahrgefühl:** Schwerkraft und Fahrzeuge in `src/bikes.js`, Physik in `src/sim.js`.
- **Gestaltung:** Regeln in `docs/GESTALTUNG.md`, gemessen mit `node tools/look.mjs`. Fahrzeuge in `src/toys.js` (Farben in `src/tin.js`), Gemälde in `src/gallery.js` (`public/art/`), alles im Bild in `src/view.js`.
- **Sound:** Motor in `src/motor.js` (`public/motor.ogg`), Musik in `src/songs.js` (`public/songs/`), welches Stück zu welchem Gemälde gehört, steht dort in `SCORE`. Neue Stücke bereitet `tools/score.sh` auf. Alles andere wird in `src/sound.js` berechnet.
- **Strecken** in `src/levels.js`, die gezeichneten in `src/drawn.js`. Nach einer Änderung lernt der Testfahrer sie neu: `node tools/scout.mjs <Nummern ab 0, mit Komma> 45`, dann `node tools/record.mjs`. `record.mjs` schreibt `src/times.js` neu, macht Ziele dabei aber nie strenger, außer mit `neu`.
- **Ziele und Gegner der anderen Fahrzeuge:** `node tools/ghosts.mjs ride <Teil> <Teile> 4.5 <Datei>` fährt alles ab, `node tools/ghosts.mjs write <Dateien>` schreibt `src/goals.js` und `public/geister/`
- **Entdeckungen:** `src/rare.js` (wie selten), `src/finds.js` (Bilder).
- **Fahrzeuge vergleichen:** `node tools/race.mjs 0 1 9`
- **Tempo:** Die Strecke wird in Quadraten vorab gemalt (`src/cells.js`, `src/trace.js`), beim Fahren wird nur noch kopiert.
- **Endlos** in `src/endless.js`, die steilen Formen in `src/steep.js`, die schweren Wege und Anstiege in `src/skill.js`, jede Art von Abschnitt ist ein Eintrag in `KINDS`. Prüfen: `node tools/endless.mjs 20 0 1` (jede Art einzeln) und `node tools/journey.mjs 5 2500 1` (lange Fahrten mit Stürzen)
- **Alle Fahrzeuge auf allen Strecken:** `node tools/check.mjs 0 1`

**Gemälde**, alle frei nutzbar (CC0) aus dem Metropolitan Museum of Art und dem Smithsonian American Art Museum. Titel, Jahr und Link stehen in `src/gallery.js` und im Spiel unter Einstellungen, „Bilder und Musik“. Der Goldrahmen ist [dieser im Metropolitan Museum](https://www.metmuseum.org/art/collection/search/459723).

**Musik**, alles gemeinfrei:
- „Bilder einer Ausstellung“ von Modest Mussorgski, Skidmore College Orchestra ([Free Music Archive](https://freemusicarchive.org/music/Skidmore_College_Orchestra/Mussorgskys_Pictures_at_an_Exhibition), Public Domain)
- Ouvertüre zu „Figaros Hochzeit“ und Sinfonie Nr. 40, erster Satz, von Wolfgang Amadeus Mozart, Czech National Symphony Orchestra ([Musopen Kickstarter Project](https://en.wikipedia.org/wiki/Musopen), Public Domain)
- Air aus der dritten Orchestersuite von Johann Sebastian Bach, USAF Strings (Werk der US-Regierung, Public Domain)
- Modern, alle CC0: „Chronos“, „Fireworks“ und „Favorite“ von Alexander Nakarada und „3 am West End“ von statusq (FreePD), „Trance Adventure“ von MintoDog und „Specular City“ von vitalezzz (OpenGameArt)

Die Orchesteraufnahmen stammen aus der Sammlung [CC0-1.0-Music](https://github.com/SoundSafari/CC0-1.0-Music). Motor: „Some sounds“ von Ziph (OpenGameArt, CC0).

Physik: [planck.js](https://github.com/piqnt/planck.js) (MIT). Schriften: Bowlby One und Barlow Semi Condensed (SIL Open Font License).
