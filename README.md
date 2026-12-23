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

- Endlos: eine Strecke, die beim Fahren immer neu entsteht, mit steilen Abfahrten, Schalen, Kuppeln, Höhlen, Dunkelheit, Lücken, Abgründen, zwei Wegen, Stürzen durch Kreise, ruhigen Strecken und wechselnden Welten. Sehr selten ist am Himmel etwas zu entdecken, weit draußen wird die Welt zum Riss. Sie wird schwerer, je weiter man kommt. Drei Leben, es zählen die Meter. Wer aufhört, fährt später dort weiter, bis das letzte Leben weg ist
- Fortschritt: Marken, Rekorde und Entdeckungen in Endlos, alles auf einen Blick hinter dem Sternezähler auf dem Start
- 95 Strecken in 19 Welten, darunter drei gezeichnete mit Kehren, Türmen, Schächten, Kreisen, Dornen und Sägen (Zeichenblock, Flipper, Schultafel), je drei Sterne nach Zeit, dazu ein Geist als Gegner
- 20 Fahrzeuge mit eigenen Fähigkeiten, freigeschaltet durch Sterne, jedes mit vier fertigen Designs
- Sechs richtige Songs und ein aufgenommener Motor, beides einzeln abschaltbar
- Eis in der Antarktis: kaum Halt, es zählt der Schwung
- Editor für eigene Strecken: mit dem Finger zeichnen, dazu fertige Teile wie Sprung, Looping, Dornen und Kreise. Teilen per Code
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
- **Designs** in `src/designs.js`, Welten in `src/regions.js`, `src/places.js`, `src/realms.js`, `src/sheets.js` und `src/themes.js`, der gemeinsame Look in `src/dye.js`, seine Farben in `src/inks.js`.
- **Sound:** Motor in `src/motor.js` (`public/motor.ogg`), Musik in `src/songs.js` (`public/songs/`), alles andere wird in `src/sound.js` berechnet.
- **Strecken** in `src/levels.js`, die gezeichneten in `src/drawn.js`. Nach einer Änderung lernt der Testfahrer sie neu: `node tools/scout.mjs <Nummern ab 0, mit Komma> 45`, dann `node tools/record.mjs`. `record.mjs` schreibt `src/times.js` neu, macht Ziele dabei aber nie strenger, außer mit `neu`.
- **Sägen und Dornen** auf den älteren Strecken stehen in `src/hazards.js`, gesetzt von `node tools/sharp.mjs`. Entdeckungen: `src/rare.js` (wie selten), `src/finds.js` (Bilder).
- **Fahrzeuge vergleichen:** `node tools/race.mjs 0 1 9`
- **Tempo:** Die Strecke wird in Quadraten vorab gemalt (`src/cells.js`, `src/trace.js`), beim Fahren wird nur noch kopiert.
- **Endlos** in `src/endless.js`, jede Art von Abschnitt ist ein Eintrag in `KINDS`. Prüfen: `node tools/endless.mjs 20 0 1` (jede Art einzeln) und `node tools/journey.mjs 5 2500 1` (lange Fahrten mit Stürzen)
- **Alle Fahrzeuge auf allen Strecken:** `node tools/check.mjs 0 1`

Musik, alle CC0 (gemeinfrei): „Chronos“, „Fireworks“ und „Favorite“ von Alexander Nakarada und „3 am West End“ von statusq (FreePD), „Trance Adventure“ von MintoDog und „Specular City“ von vitalezzz (OpenGameArt). Motor: „Some sounds“ von Ziph (OpenGameArt, CC0).

Physik: [planck.js](https://github.com/piqnt/planck.js) (MIT). Schriften: Bowlby One und Barlow Semi Condensed (SIL Open Font License).
