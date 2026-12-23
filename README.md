# Looping

Motorradspiel fürs Handy: Gas geben, neigen, Loopings fahren, Bestzeiten schlagen. Läuft im Browser und lässt sich als App installieren.

**Spielen:** https://skavos.github.io/looping/

## Steuerung

| | Handy | Computer |
|---|---|---|
| Gas | rechte Hälfte halten | Pfeil hoch |
| Bremse, rückwärts | linke Hälfte halten | Pfeil runter |
| Lehnen und drehen | Handy neigen | Pfeil links, rechts |

Antwortet der Neigungssensor nicht, erscheinen Knöpfe. Wer lieber mit Knöpfen fährt, stellt das in den Einstellungen um.

## Installieren (Android)

Link in Chrome öffnen, Menü oben rechts, „App installieren“. Danach startet das Spiel im Vollbild, quer und ohne Internet.

## Was es gibt

- 60 Strecken in zwölf Welten, je drei Sterne nach Zeit, dazu ein Geist als Gegner
- 19 Fahrzeuge mit eigenen Fähigkeiten, freigeschaltet durch Sterne, jedes mit vier fertigen Designs
- Editor für eigene Strecken, Teilen per Code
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
- **Designs** in `src/designs.js`, Welten in `src/regions.js`, `src/places.js` und `src/themes.js`.
- **Strecken** in `src/levels.js`. Nach einer Änderung lernt der Testfahrer sie neu: `node tools/times.mjs <Nummer ab 0> 400`, dann `node tools/record.mjs`. Achtung: `record.mjs` schreibt `src/times.js` neu.
- **Alle Fahrzeuge auf allen Strecken:** `node tools/check.mjs 0 1`

Physik: [planck.js](https://github.com/piqnt/planck.js) (MIT). Schriften: Bowlby One und Barlow Semi Condensed (SIL Open Font License).
