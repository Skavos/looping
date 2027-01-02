# Looping

Motorradspiel fürs Handy: Gas geben, neigen, springen, Bestzeiten schlagen. Läuft im Browser und lässt sich als App installieren.

**Spielen:** [skavos.github.io/looping](https://skavos.github.io/looping/)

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

- Endlos: eine Strecke, die beim Fahren immer neu entsteht, mehr als die Hälfte davon erfindet das Spiel Strich für Strich selbst. Dazu Klippen, Skischanzen, brechende Wellen, Höhlen, Dunkelheit, zwei Wege, ein riesiger Sturz mit Rampen, Trichtern und Kreisen, ein spitzer Berg und eine Stelle, an der es rückwärts weitergeht. Alle paar Minuten fährt man durch einen Goldrahmen ins nächste Gemälde. Sehr selten ist am Himmel etwas zu entdecken, weit draußen wird die Welt zum Riss. Es geht genauso viel hoch wie runter, und es wird schwerer, je weiter man kommt. Drei Leben, es zählen die Meter. Schwere Wege über dem leichten bringen ein Leben extra. Dieselbe Strecke lässt sich gegen die eigene Fahrt noch einmal fahren. Wer aufhört, fährt später dort weiter, bis das letzte Leben weg ist
- Fortschritt: Sterne, Fahrzeuge und Entdeckungen hinter dem Sternezähler auf dem Start, Rekorde eine Seite weiter
- Ein Museum bei Nacht: Jedes Gemälde ist erst dunkel untermalt und bekommt Farbe, wo man fährt. In der Galerie ist es so weit gemalt, wie man Strecken darin geschafft hat
- 130 Strecken in 26 Gemälden, von Hokusais Welle bis zu Kandinskys „Komposition 8“, von leicht nach schwer gehängt. Darunter drei Welten mit gezeichneten Strecken: Kehren, Türme, Schächte, Kreise und Spitzen, die der Fahrer nicht berühren darf. Besonders schwer ist „Regenbogen“: fünf kurze Strecken hoch über dem Meer. „Bergsee“, „Venedig“, „Gefallener Engel“, „Toledo“ und „Stierkampf“ haben je fünf ganz kurze, zum schnellen Nochmal. Vor dem Start sieht man die ganze Strecke. Je drei Sterne nach Zeit
- Rennen (unter Strecken, oben links): fünf Strecken gegen drei Gegner, jedes Mal neu gewürfelt. Vor jeder wählt man aus zwei Fahrzeugen und hat drei Versuche, die beste Zeit zählt. Punkte für jeden Platz, im Finale doppelt. „Gleiches Rennen“ fährt gegen den eigenen letzten Lauf. Ein Sieg hängt als Plakette am Gemälde des Finales
- Zur Musik: Bei jedem Gemälde gibt es eine Fahrt zu seinem Musikstück, die von selbst fährt. Jeder Ton ist eine goldene Leiste, genau auf den Schlag getroffen, mit Loopings, Spiralen, Türmen, Tunneln und Saltos. Kommt eine Melodie wieder, kommt auch ihre Figur wieder. Wer lieber selbst fährt, bekommt eine Linie, die der Melodie folgt. Jedes Mal eine neue Strecke
- Zwei Zeiten je Strecke, eine mit 100 PS und eine mit mehr, jede mit eigenen Zielen, Sternen und einem Gegner, ebenso die Bestweite in Endlos. Wer drei Sterne hat, sieht die Meisterzeit: Wer sie schafft, bekommt goldene Sterne
- 14 Fahrzeuge mit 100, 300 oder 350 PS, jedes fährt sich anders, freigeschaltet durch Sterne, die stärksten und die Kanone ganz zum Schluss, jedes nach einem echten Vorbild und mit vier fertigen Designs
- Musik vom Orchester, zu jedem Gemälde ein eigenes Stück, im Menü die Promenade aus „Bilder einer Ausstellung“. Wer mag, stellt auf moderne Songs um. Dazu ein aufgenommener Motor, alles einzeln abschaltbar
- Eis in den Schneebergen: kaum Halt, es zählt der Schwung
- Editor für eigene Strecken (unter Strecken, „Eigene“): mit dem Finger zeichnen, dazu fertige Teile wie Sprung, Looping, Wippe und Kreise. Teilen per Code
- Spielstand auf dem Gerät, Umzug über „Spielstand kopieren“ in den Einstellungen unter „Mehr“
- Ist Klarheit im selben Browser mit Nextcloud verbunden, kommt der Spielstand von selbst als Datei dorthin (`src/cloud.js`). Zurück geht es nur von Hand: „Spielstand einfügen“, „Datei laden“

## Entwickeln

```bash
npm ci
npm test             # Strecken fahrbar, Zeiten, Codes, Spielstand
npm run build        # eine einzelne Seite in dist/index.html
npm run build:pages  # dazu Symbole, Manifest und Offline-Start
```

Jeder Push auf `main` testet und veröffentlicht über GitHub Actions.

| Was | Wo |
|---|---|
| Fahrgefühl | Fahrzeuge und Schwerkraft `src/bikes.js`, Physik `src/sim.js`, Steuerung `src/input.js` |
| Strecken | `src/levels.js`, umgebaute `src/ways.js`, kurze `src/short.js`, zu Kandinsky `src/lean.js`, gezeichnete `src/drawn.js` |
| Zeiten für Sterne | `src/times.js`, je Strecke `[3 Sterne, 2 Sterne, Meisterzeit]` in Sekunden |
| Ziele und Bestzeiten | `src/goals.js`, `src/records.js`, Gegner in `public/geister/` |
| Rennen | `src/cup.js`, welches Fahrzeug welche Strecke schafft `src/pairs.js` |
| Endlos | `src/endless.js` (jede Art ist ein Eintrag in `KINDS`), selbst erfundene Linien `src/invent.js`, große Stellen `src/grand.js`, steile Formen `src/steep.js`, schwere Wege und Anstiege `src/skill.js`, Gegner `src/mate.js` (gelenkt von `src/rider.js`), eigene Fahrten `src/trail.js` |
| Zur Musik | `src/bars.js` (Fahrt über die Leisten), `src/notes.js` (ihre Töne), selbst fahren: `src/concert.js` (Strecke und Takt), `src/sing.js` (die Linie aus den Tönen), `src/scores.js` (Melodien, Namen und Längen der Stücke) |
| Entdeckungen | `src/rare.js` (wie selten), `src/finds.js` (Bilder) |
| Bild | `src/view.js`, das unfertige Gemälde `src/ground.js`, vorab gemalt in `src/cells.js`, `src/trace.js`, `src/studio.js` |
| Oberfläche | `src/style.css`, Antwort auf Berührung `src/press.js` |
| Fahrzeuge | `src/toys.js`, Farben `src/tin.js` |
| Gemälde | `src/gallery.js`, Bilder in `public/art/` |
| Ton | Motor `src/motor.js`, Musik `src/songs.js`, Geräusche `src/sound.js` |

Werkzeuge, alle mit `node tools/<name>`:

| Werkzeug | Wofür |
|---|---|
| `look.mjs` | Oberfläche messen: Kontrast, Größen, Tippziele, eine Hauptaktion |
| `check.mjs 0 1` | alle Fahrzeuge auf allen Strecken |
| `hang.mjs 0 1` | wie schwer jedes Gemälde ist und ob Gas allein reicht, für die Reihenfolge an der Wand |
| `race.mjs 0 1 9` | Fahrzeuge vergleichen |
| `scout.mjs <Nummern ab 0, mit Komma> 45` | Testfahrer lernt Strecken neu |
| `record.mjs` | danach Fahrten aufnehmen (`src/runs.js`), die Meisterzeit folgt daraus |
| `ghosts.mjs ride <Teil> <Teile> 1.5 <Datei> blitz` | Gegner für mehr als 100 PS: der Blitz fährt alles ab, danach schreibt `ghosts.mjs write <Dateien>` `public/geister/` und die Meisterzeiten |
| `fair.mjs ride <Teil> <Teile> 24 <Datei> flitzer,blitz` | wie schwer eine Strecke für einen Menschen ist: ein Fahrer mit später, unruhiger Hand übt sie. `fair.mjs write <Dateien>` macht daraus die Zeiten für drei und zwei Sterne. Vergleicht auch Fahrzeuge |
| `endless.mjs 20 0 1` | jede Art von Abschnitt in Endlos einzeln |
| `pairs.mjs ride <Teil> <Teile> <Datei>` | welches Fahrzeug welche Strecke im Rennen schafft, danach schreibt `pairs.mjs write <Dateien>` `src/pairs.js`. `pairs.mjs race 14 geübt 23` misst, wie oft ein Testfahrer gewinnt |
| `flow.mjs kinds 10 0 4` | wo ein Fahrer mit menschlicher Reaktion holpert, steht und stürzt, auch für ganze Fahrten (`trips`) und feste Strecken (`tracks`) |
| `gaps.mjs 20 0 1` | wer mit Vollgas in eine Lücke fällt, auch auf ganzen Fahrten (`trip`) |
| `risk.mjs` | Stürze in Endlos bei gleichmäßigem Tempo |
| `journey.mjs 5 2500 1` | lange Fahrten in Endlos mit Stürzen |
| `hearts.mjs` | ob die schweren Wege Übung brauchen und schaffbar sind |
| `music.mjs 2 1 flitzer` | ob ein Gemälde in Endlos mit seinem Musikstück endet |
| `concert.mjs 2 0 1 flitzer` | wie gut Strecke und Musik zusammenpassen: Schläge getroffen, auf und ab wie die Melodie, Stürze |
| `bars.mjs` | wie sauber die Fahrten über die Leisten sind, mit `find <Teil> <Teile> 240` die besten suchen |
| `score.sh` | neue Musikstücke aufbereiten |
| `melody.py <nmp.onnx> <Stück>` | mit `python3`: liest die Melodie aus einer Aufnahme (braucht librosa, onnxruntime und das kleine Netz aus basic-pitch, steht oben in der Datei) |
| `beats.py <nmp.onnx> <Stück>` | mit `python3`: liest die Töne für die Leisten |
| `again.py <Stück>` | mit `python3`: findet, was in einem Stück wiederkommt |

## Dokumentation

| Datei | Inhalt |
|---|---|
| [AGENTS.md](AGENTS.md) | Regeln und Wünsche, verbindlich für jede Änderung. `CLAUDE.md` bindet sie nur ein. |
| [docs/GESTALTUNG.md](docs/GESTALTUNG.md) | Gestaltung „Nachts im Museum“, Bedeutung aller Dinge und Wörter, Studien |
| [docs/ENTSCHEIDUNGEN.md](docs/ENTSCHEIDUNGEN.md) | was entschieden und verworfen wurde, frühere Fehler |

## Bilder, Musik, Fremdes

**Gemälde**, alle frei nutzbar (CC0) aus dem Metropolitan Museum of Art und dem Smithsonian American Art Museum, dazu Cabanels „Der gefallene Engel“ aus dem Musée Fabre ([gemeinfrei](https://archive.org/details/alexandre-cabanel-lucifer), Ausschnitt) und Kandinskys „Komposition 8“ nach einem [Foto auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kandinsky_-_Composition_8,_July_1923.jpg) (Foto CC0, entzerrt). Titel, Jahr und Link stehen in `src/gallery.js` und im Spiel unter Einstellungen, „Mehr“, „Bilder und Musik“. Rahmen, Wand und Podest sind eigene Bilder.

**Musik**, alles gemeinfrei:
- „Bilder einer Ausstellung“ von Modest Mussorgski, Skidmore College Orchestra ([Free Music Archive](https://freemusicarchive.org/music/Skidmore_College_Orchestra/Mussorgskys_Pictures_at_an_Exhibition), Public Domain)
- Ouvertüre zu „Figaros Hochzeit“ und Sinfonie Nr. 40, erster Satz, von Wolfgang Amadeus Mozart, Czech National Symphony Orchestra ([Musopen Kickstarter Project](https://en.wikipedia.org/wiki/Musopen), Public Domain)
- Air aus der dritten Orchestersuite von Johann Sebastian Bach, USAF Strings (Werk der US-Regierung, Public Domain)
- Aus der Wassermusik von Georg Friedrich Händel, ein Konzert für Trompeten von Johann Ernst Altenburg und das Konzert Nr. 4 für fünf Flöten von Joseph Bodin de Boismortier, US Army Old Guard Fife and Drum Corps, Album „Celebrating 50 Years“ (Werk der US-Regierung, Public Domain)
- Mondscheinsonate, dritter Satz (Presto agitato), von Ludwig van Beethoven, Paul Pitman für Musopen ([archive.org](https://archive.org/details/MoonlightSonata_845), Public Domain)
- „In der Halle des Bergkönigs“ aus der ersten Peer-Gynt-Suite von Edvard Grieg ([Musopen-Sammlung](https://archive.org/details/MusopenCollectionAsFlac), Public Domain)
- Scherzo aus dem ersten Streichquartett von Alexander Borodin ([Musopen-Sammlung](https://archive.org/details/MusopenCollectionAsFlac), Public Domain)
- Vorspiel zu „Carmen“ von Georges Bizet, Musopen ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Carmen_-_Prelude_to_Act_1.ogg), CC0)
- Modern, alle CC0: „Chronos“, „Fireworks“ und „Favorite“ von Alexander Nakarada und „3 am West End“ von statusq (FreePD), „Trance Adventure“ von MintoDog und „Specular City“ von vitalezzz (OpenGameArt)

Die übrigen Orchesteraufnahmen stammen aus der Sammlung [CC0-1.0-Music](https://github.com/SoundSafari/CC0-1.0-Music). Motor: „Some sounds“ von Ziph (OpenGameArt, CC0).

Physik: [planck.js](https://github.com/piqnt/planck.js) (MIT). Schrift: Source Serif 4 von Adobe (SIL Open Font License).
