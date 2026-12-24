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
  - Drehung (auf Wunsch zweimal nachgestellt): Flitzer bei voller Neigung 360 Grad in 1,2 s. In der Luft bremst sie schneller ab, als sie anläuft, nach dem Loslassen kommen nur noch 23 Grad dazu. So lässt er sich genau aufsetzen. Am Boden hebt volle Neigung ein Rad an, mit Gas schneller; bis zur halben Neigung bleiben beide Räder unten.
  - Beschleunigung (auf Wunsch, wie im Original): Steht ein angetriebenes Rad auf dem Boden, zieht es sofort und voll, mit beiden Rädern genauso wie mit einem (`PUSH`). Bergauf fast genauso, erst wenn es sehr steil wird deutlich weniger (`HILL`). Nie wieder davon abhängig machen, wie viel Gewicht gerade auf dem Rad liegt.
  - Reibung (auf Wunsch): Motor und Bremse kippen das Fahrzeug nur begrenzt (`bite`, `drag`, `poise`). Gas allein und Bremse allein überschlagen nie, auch nicht am Hang, erst Lehnen dazu. Wer im Stand weiter bremst, rollt rückwärts.
  - Federung haben nur Retro und Sprungfeder (auf Wunsch). Für eine Federung im Original gibt es keinen Beleg.
  - Geist: ein Rad über, eins unter der Linie greift besser und ist 20 % schneller (`CLAMP`), wie der „Scissor Lock“ im Original.
  - Eis (`ice` in `track.js`): fast keine Reibung, nur in den Schneebergen und im Editor.
  - **Kein Trampolin, kein Turbo, keine Sägen, keine Dornen** (auf Wunsch wieder raus). Codes alter eigener Strecken mit solchen Teilen gehen noch (`OLD` in `levels.js`).
  - Spitzen (auf Wunsch, `tips`, `peak`, `star` in `track.js`): Die Linie selbst läuft spitz zu. Treffen Fahrer oder Rahmen die Spitze, ist es ein Sturz, Reifen dürfen darüber. Geist-Fahrzeugen macht sie nichts. Gedacht für Stürze durch Kreise, sonst nur genau geplant, nicht im Editor.
  - Der Motor schiebt nur und bremst nie (`drive`). Vorher hielt er bei Höchsttempo auch die Drehzahl und bremste dadurch in Rampen und Loopings, mal ja, mal nein.
- **Steuerung:** Neigen, links Bremse, rechts Gas. Knöpfe zum Lehnen nur, wenn der Sensor schweigt oder in den Einstellungen gewählt.
- **Die Strecke ist eine Linie**, nie eine gefüllte Fläche. Sonst passen die Geist-Fahrzeuge nicht, die nur mit den Rädern aufliegen.
- **Fahrzeuge:** Super = schneller, dreht schneller, Geist. Akrobat = dreht schneller. Geist = nur Geist. Ninja = dreht schneller und Geist. Kein Zombie. Holzbock steigt leicht aufs Hinterrad. Die übrigen haben je eine eigene Fähigkeit, die in einem Satz in der Garage steht (`note`) und bei der ersten Fahrt einmal als Hinweis kommt.
- **Designs statt Farbkasten:** Jedes Fahrzeug hat vier fertige, passende Designs zum Antippen (`LOOKS` in `toys.js`). Keine Wahl von Lack, Felgen oder Mustern.
- **Ruhig beim Fahren:** Nur die Räder drehen sich. Animationen nur in der Oberfläche, wenn man etwas geschafft hat.
- **Look: Museum** (auf Wunsch grundsätzlich neu, der alte wirkte künstlich und ohne Charakter). Regeln, Gründe und Studien in `docs/GESTALTUNG.md`, dort nach CRAP und SEEV (auf Wunsch). Jede Welt ist ein echtes, frei nutzbares Gemälde (`gallery.js`), die Strecke eine Goldleiste, die Fahrzeuge Blechspielzeug mit echten Vorbildern (`toys.js`). Nichts Erzeugtes, nichts nachgemalt. Nur Bilder mit CC0 und Quelle.
- **Klare Trennung** (auf Wunsch): Strecke, Fahrzeug und alles, was man berühren kann, haben eine dunkle Kontur und eine cremefarbene Kante. Die Gemälde liegen unter einem leichten Dunst. Prüfen: in Graustufen ansehen.
- **Pause und Zurück** (auf Wunsch, wie in normalen Spielen): Pfeil, Escape und Zurück-Geste gehen überall genau einen Schritt zurück, aus den Einstellungen in der Pause also wieder in die Pause.
- **Gezeichnete Welten** (auf Wunsch, wie die Community-Strecken des Vorbilds, `drawn.js`): Kehren, Rückwärtsrollen, Türme, Stürze durch Kreise ohne richtigen Weg, knappe Lücken, Spitzen. Sie dürfen richtig schwer sein.
- **Kaum Loopings** (auf Wunsch): Man fährt nur mit Gas durch. Höchstens in vier Strecken, in Endlos sehr selten.
- **Editor** (auf Wunsch): Die Strecke zeichnet man mit dem Finger (Teil `z`, `drawn` in `levels.js`), geglättet, immer nach rechts. Loopings und alles Besondere bleiben fertige Teile.
- **Startbildschirm nach Häufigkeit** (auf Wunsch): Losfahren sind große Schilder rechts beim Daumen, Seiten sind schlichte Platten darunter, Seltenes (Einstellungen, Editor) klein in der Ecke. In den Einstellungen führt „Hauptmenü“ von überall zurück.
- **Endlos** (auf Wunsch, `endless.js`): extrem abwechslungsreich, mit wiederkehrenden Passagen, Abgründen, bei denen man die Landung nicht sieht, Dunkelheit und Höhlen mit Decke. Keine erkennbaren Bausteine: Alle Maße werden gewürfelt, Abschnitte gehen ineinander über. Nach einem Sturz geht es am letzten Abschnitt weiter, drei Leben, jede neue Welt bringt eins zurück, außer bei Geist-Fahrzeugen: Die können nur fallen. Zählt nur Meter, keine Sterne.
  - **Lücken** (auf Wunsch wenig, vorher flog man zu oft raus): im Schnitt alle 260 m, breite nur alle 700 m. Geist-Fahrzeuge treffen sie öfter (`OPEN`, `SELDOM`), sonst kann ihnen nichts passieren; `ghost` steht deshalb auch in der gespeicherten Fahrt. Auch mit Vollgas und schnellen Fahrzeugen soll man fast überall durchkommen.
  - **Linie mit Schwung** (auf Wunsch, vorher war gut die Hälfte flach und nach jedem Sprung lag ein langes Brett): Gerade Stücke ab 5,5 m werden zu Mulden, Wellen und Schwüngen (`roll`), außer die Art braucht ebenen Boden (`still`). Große Formen wie `achterbahn`, `schalen`, `kuppel`, `kaskade` sind in jeder Welt ein Thema (`BOLD`), Seltenes wie zwei Wege, Höhlen und Stürze springt für Überraschungen ein (`TREAT`), und von zwei gewürfelten Arten kommt die seltenere (`rarer`).
  - **Anlauf** (`lead`): Vor allem, was Tempo braucht (`fast`), geht es nur eben oder bergab, nie über einen Buckel. Wer in der Luft ist, wird nicht schneller; mit Buckeln blieben Testfahrten stecken. Hinauf geht es nur vor Abfahrten und Langsamem.
  - Jede Fahrt hat eine neue Strecke. Der Anfang ist nicht langweilig (`FIRST`), danach wird es schwerer durch dichtere Abschnitte, mehr Dunkelheit und schwerere Arten (`late`, `HARD`), nicht durch Maße, die niemand schafft. Manchmal gibt es zwei Wege (`gabel`), die Kamera zeigt dann beide.
  - Nichts geht verloren: Die Fahrt bleibt gespeichert (`store.ride`: Nummer der Strecke, Stelle, Leben) und geht am letzten Abschnitt weiter, bis das letzte Leben weg ist.
  - **Entdecken** (auf Wunsch, wie Minecraft): sehr selten etwas am Himmel (`rare.js`, etwa alle 2 km, das Einhorn fast nie), ruhige Welten (`ruhe`), weit draußen der Riss mit umgekehrten Farben (`riss`). Gesammelt unter Fortschritt. Nie ein Hinweis, was fehlt, nur Schatten.
  - Schweres ist hier überlegt und selten: Etwa 99 % muss schaffbar sein.
- **Garage** (auf Wunsch): Spätere Fahrzeuge sind im Ganzen besser, gemessen mit `tools/race.mjs`. Der Frosch bleibt genau, wie er ist.
- **Ziele** (auf Wunsch einmal strenger, weil der Nutzer den Testfahrer immer schlug): `record.mjs neu`. Verdiente Sterne bleiben immer.
- **Maßstab ist der Flitzer:** Er muss jede Strecke und jeden Abschnitt schaffen. Andere Fahrzeuge dürfen an einzelnen Stellen scheitern, das macht den Reiz aus.
- **Fortschritt erleben** (auf Wunsch): Beim Fahren in Endlos ein dünner Balken bis zur nächsten Marke (250 m, 500 m, dann jeder Kilometer) und die Marke groß im Bild. Am Ende Zeit, Welten, Saltos, weitester Sprung, Rekorde in Gelb, sonst „Noch 305 m bis zur Bestweite“. Nach neuen Sternen, wie weit es zum nächsten Fahrzeug ist. Alles zusammen hinter dem Sternezähler auf dem Start (`progress`). Keine Serien, keine Tagesziele, keine Münzen.
- **Pause** hält alles an, danach drei, zwei, eins. Einstellungen gibt es auch in der Pause und bei den Strecken.
- **Ton** (auf Wunsch): klassisches Orchester, zu jedem Gemälde ein eigenes Stück (`SCORE` in `songs.js`), in den Menüs die Promenade aus „Bilder einer Ausstellung“. Der Nutzer mag das sehr. Am Tor blendet die Musik über, wer zurückkommt, hört das Stück weiter. Nur Aufnahmen, die nachweislich gemeinfrei oder CC0 sind (steht in der Datei oder beim Orchester), nie NCS. „Modern“ sind die sechs alten Songs. Der Motor ist eine Aufnahme in vier Drehzahlen mit Gängen (`motor.js`) und lässt sich einzeln abschalten. Er ist rau, aber nicht laut (auf Wunsch): leicht übersteuert, mit hörbarem Takt, kurze Lücke beim Schalten, nichts Scharfes in den Höhen. Der Anfang der Musik und der Motor werden vor dem ersten Tippen geladen; Ton erlaubt der Browser erst beim Loslassen des Fingers, deshalb hört `sound.js` auch auf `pointerup`.
- Das Spiel steht im Vordergrund: wenig Text, alltägliche Wörter, Gleiches sieht gleich aus. Eine gelbe Hauptaktion pro Seite.
- Wörter: Ziel = Zeit für 3 Sterne, Beste = eigene Bestzeit, Gegner = Geist auf der Strecke.

## Technik
- Reines JavaScript, planck.js, Canvas, esbuild. Keine weiteren Abhängigkeiten ohne Grund.
- Physik läuft fest mit 120 Schritten je Sekunde, unabhängig vom Bild.
- **Flüssig auf dem Handy** (auf Wunsch, zweimal nachgebessert): Beim Fahren werden nur fertige Bilder kopiert, keine Linie gezogen. Die Strecke liegt in Quadraten von 512 Punkten vor (`cells.js`, Formen und Farben in `trace.js`), ein zweiter Worker malt sie voraus, höchstens 56 MB. Fehlen gleich nach dem Start noch welche, zeichnet `view.js` die Linie für ein paar Bilder direkt. Fahrzeuge sind Stempel (`stamp` in `bikeart.js`), Kleines auf der Strecke `put` in `view.js`. Neues immer vorab malen.
  - Die Worker malen mit dem Prozessor (`willReadFrequently`), damit der Grafikchip nur kopiert.
  - Kommt das Handy trotzdem nicht mit, wird das Bild während der Fahrt etwas gröber (`ease`), ohne etwas neu zu malen.
  - In der Pause wird nichts gezeichnet, gespeichert wird erst, wenn das Menü steht. Pause und Neustart reagieren schon auf die Berührung (`quick`), ein `click` kommt nicht, solange der andere Daumen auf Gas liegt.
- **Endlos bleibt schaffbar:** Jede neue Art in `KINDS` mit `tools/endless.mjs` prüfen, danach `tools/journey.mjs`; „STUCK“ darf mit dem Flitzer nicht vorkommen. Der vierte Wert von `journey.mjs` sagt, wie viele Welten schon hinter einem liegen, so prüft man die späten, schweren Stellen. Boden wird stückweise gelegt und geräumt (`sync` in `sim.js`), die nächste Welt nebenbei gemalt.
  - **Flüssig laden** (auf Wunsch, sehr wichtig): `studio.js` hält die gemalten Welten bereit. Ein Worker (`painter.js`) malt vor, was als Nächstes kommen kann: auf dem Start alles, was ein Tipp öffnet, in Endlos die Welt hinter dem nächsten Tor. Darf die Seite keinen Worker starten, malt sie selbst, ein Bild je Einzelbild. Jedes Bild wird sofort einmal mit einem Punkt gezeigt, sonst lädt es der Browser erst, wenn man es sieht.
  - Am Tor blenden beide Welten kurz ineinander über, ohne Blitz.
- **Wischen in Listen:** Hochkant ist das Bild gedreht, dann rollt der Browser keine Listen. Das macht `slide.js`; neue Listen und Fenster dort anmelden.
- **Neigen:** Gezählt wird der Winkel, um den man das Handy wie ein Lenkrad dreht, egal wie schräg man es hält (`input.js`). Volle Lage bei 36, 50 oder 62 Grad (Stark, Normal, Sanft); auf Wunsch zweimal ruhiger gemacht, 22 und 42 Grad waren zu empfindlich.
- **Sicherung:** Das Spiel sendet nie selbst etwas. Klarheits eingebettete Seite liest `looping` und legt es in die eigene Nextcloud (`cloud.js`), nur in eine Richtung.
- `localStorage`-Schlüssel `looping` und die Codes `LOOP1` und `LOOPING1` nie ändern. Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.
- `id` der Strecken nie ändern, daran hängen die Bestzeiten. Neue Welten nur hinten anfügen, eigene Strecken merken sich die Nummer der Welt. Jede neue Welt braucht eine Zeile in `GALLERY` (`gallery.js`), ein Bild in `public/art/` und `public/art/klein/` und ein Stück in `SCORE` (`songs.js`). Auch Form und Höhe fertiger Strecken bleiben, sonst passen aufgezeichnete Fahrten nicht mehr. Muss es doch sein, bekommt die Strecke `rev`: Dann beginnt die Bestzeit neu, die Sterne bleiben.
- Vor jedem Commit: `npm test`, `npm run build:pages`. Nach Änderungen an der Oberfläche auch `node tools/look.mjs` (Kontrast, Schriftgrößen, Tippziele, eine Hauptaktion). Nach Änderungen an Strecken oder Physik auch `tools/check.mjs`. Nach Änderungen an der Physik passen die gelernten Fahrten nicht mehr: `tools/scout.mjs` für alle Strecken (45 s je Strecke, in vier Teilen gleichzeitig), dann `tools/record.mjs`. Ziele werden dabei nie strenger, außer der Nutzer will es.
