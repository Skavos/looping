# AGENTS.md – Looping

Persönliches Motorradspiel (Android-PWA, GitHub Pages) für **einen** Nutzer. Oberfläche deutsch, Code und Kommentare englisch.

## Leitidee
**Das Fahrgefühl geht vor allem anderen**, Mechanik wie Bike Race, nicht wie Hill Climb Racing. Man fährt ohne Nachdenken los, wird spürbar besser und entdeckt immer wieder Neues.

## Zusammenarbeit (in allen Apps gleich)
- **Vor jeder Änderung: lohnt sie sich?** Gilt auch, wenn der Nutzer sie selbst vorschlägt, und für eigene Vorschläge. „Never change a running system“: Was läuft, bleibt, wenn der Nutzen nicht klar größer ist.
  1. **Zweck:** Hilft sie dem, wofür die App da ist, oder schadet sie ihm?
  2. **Risiko:** Was könnte dabei kaputtgehen (Daten, Bedienung, Offline, Updates)?
  3. **Aufwand:** Lohnt sie sich, obwohl die App dadurch komplexer wird? Geht es einfacher oder ganz ohne?

  Spricht etwas dagegen: erst kurz und ehrlich sagen und eine Empfehlung geben, dann den Nutzer entscheiden lassen. Spricht nichts dagegen: einfach machen, ohne Rückfrage.
- **Eigenes Urteil:** Nicht sofort zustimmen. Bei einem Einwand neu prüfen und begründen, auch wenn das Ergebnis „bleibt so“ heißt. „Entscheide du“ heißt: entscheiden und kurz begründen.
- **Fertig ist eine App**, wenn man sie gern öffnet, alles gleich findet, ihr vertraut und nicht mehr über sie nachdenkt. Das dann auch sagen und nicht von selbst den nächsten Umbau vorschlagen.
- **Belege vor Gefühl:** Studien und Messungen entscheiden, mit Quelle und ehrlicher Grenze. Vorher in `docs/ENTSCHEIDUNGEN.md` nachsehen: Verworfenes nicht wieder vorschlagen.
- **Nichts ungefragt entfernen:** Funktionen und gewohnte Abläufe erst nach Rückfrage streichen. Geht es um Logik oder Bedienung, bleibt das Aussehen.
- **Verlass geht vor:** Daten gehen nie verloren, alte Sicherungen bleiben lesbar, alles läuft offline. Speicherformate nur erweitern.
- **Firefox für Android:** Dort laufen die Apps, als Symbol auf dem Startbildschirm. Nichts darf nur in Chrome gehen. Wurde nur mit Chromium geprüft, das dazusagen.
- **Diktierte Nachrichten:** Namen und Fachwörter kommen oft falsch an. Sinngemäß verstehen, die Deutung kurz nennen, nur bei echter Unklarheit fragen.
- **Antworten an den Nutzer:** deutsch, kurz, einfache Wörter. Immer sagen, was geprüft ist und was nicht (das echte Handy meist nicht).
- **Sichtbare Änderungen** erst als Bild zeigen (hell, dunkel, kleines Handy), wenn sie mehr als eine Kleinigkeit sind. Geht es um Geschmack oder Logik: ein paar Entwürfe mit Empfehlung und wenige Fragen zum Antippen.
- **Git:** Oft arbeiten mehrere Chats gleichzeitig. Vor dem Anfangen und vor jedem Push `git fetch` und `origin/main` zusammenführen, nie überschreiben, nie force-push. Ein Push auf `main` geht sofort aufs Handy: nur, wenn der Nutzer es in diesem Chat erlaubt hat. Danach den Lauf in GitHub Actions abwarten und Bescheid sagen, wenn es online ist. Commits deutsch: was sich ändert und warum.
- **Öffentliches Repo:** nie echte Daten, Namen, Adressen (auch nicht von Nextcloud oder Worker), Schlüssel oder Persönliches aus Chats in Code, Tests, Bildern oder Doku.
- **Doku mitziehen:** Ändert sich eine Regel, hier den alten Satz ersetzen, keinen zweiten anhängen. Gründe und Verworfenes gehören nach `docs/ENTSCHEIDUNGEN.md`. Diese Datei bleibt unter 200 Zeilen.

## Aussehen und Texte (in allen Apps gleich)
- **Kein KI-Look, der wichtigste Wunsch:** keine Floskeln, keine Erklärtexte zur Oberfläche, keine Verläufe, Schatten, Pillen, Kästen um alles oder farbigen Balken links, keine Allerweltsschrift, kein Creme mit Terrakotta, kein Lila. Das Aussehen kommt aus der Sache der App: eigen, aber schlicht und ruhig.
- **Gleiches gleich, Verschiedenes verschieden**, im Aussehen und in den Wörtern. Jede Funktion hat genau einen Platz und einen Namen.
- **SEEV** (Salience, Effort, Expectancy, Value): Häufiges und Wichtiges auffällig und nah am Daumen, Seltenes weiter weg oder zugeklappt, alles dort, wo man es erwartet. **CRAP** (Contrast, Repetition, Alignment, Proximity) für die Anordnung.
- **Nicht überladen:** eine gefüllte Hauptaktion je Seite, höchstens ein Hinweis, nichts zweimal sagen, kein Scrollen wegen ein paar Punkten. Aber nie etwas verstecken, das der Nutzer geplant oder eingetragen hat.
- **Nichts ändert sich still:** Ein Knopf tut nur, was darauf steht. Ändert sich noch etwas mit, steht es am Knopf oder in der Rückmeldung. „Rückgängig“ statt Rückfrage. Nichts taucht plötzlich auf oder verschwindet, ohne dass man sieht, warum.
- **Keine Verwaltung:** Die App schlägt vor, der Nutzer wählt. Wenige Begriffe, keine Frage, die die App selbst beantworten kann, kein Druck durch etwas, das gerade nicht geht.
- **Belohnen statt bestrafen:** keine Tages-Serien, keine Münzen, kein Schuldgefühl, nie Rot für Versäumtes. Nichts beschönigen und nichts behaupten, was nicht stimmt.
- **Texte:** kurz, alltägliches Deutsch, keine halben Übersetzungen, kein Zuspruch. Wörter statt Zeichen: keine „→“, „…“, „·“, „✓“ und keine Gedankenstriche in der Oberfläche.

## Nicht wieder einbauen
- Kein Trampolin, kein Turbo, keine Sägen, keine Dornen, kein Zombie. Codes alter eigener Strecken mit solchen Teilen gehen noch (`OLD` in `levels.js`).
- Kaum Loopings: Man fährt nur mit Gas durch. Höchstens in vier Strecken, in Endlos sehr selten.
- Kein Farbkasten: Jedes Fahrzeug hat vier fertige, passende Designs (`LOOKS` in `toys.js`).
- Keine Serien, Tagesziele, Münzen. Nie ein Hinweis, was bei den Entdeckungen fehlt, nur Schatten.
- Keine NCS-Musik, kein 8-Bit. Nur Aufnahmen und Bilder, die nachweislich gemeinfrei oder CC0 sind, mit Quelle.

## Fahrgefühl (`sim.js`, `bikes.js`)
- **Tempo der Welt** (`PACE` in `bikes.js`, auf Wunsch wie in Bike Race): Alles läuft 1,3-mal so schnell wie die Physik rechnet, Fallen, Anziehen und Höchsttempo. Sprünge bleiben gleich weit. Was der Fahrer in Sekunden erlebt, zählt in `STEP`, nicht in `DT`. Ändert sich `PACE`, braucht `today` in `store.js` eine neue Umrechnung der Bestzeiten.
- **Drehung** (auf Wunsch einheitlich): In der Luft sagt allein das Handy, wie schnell es dreht: halbe Neigung halb so schnell, vor wie zurück, gleich mit und ohne Gas oder Bremse, bei allen Fahrzeugen dasselbe (360 Grad in 1,23 s). Nur Akrobat, Ninja und Super drehen schneller (0,9 s), das BMX am schnellsten (0,73 s). Sie beginnt weich (0,11 s, `EASE`) und hört schnell auf (0,07 s, `HALT`). Am Boden hebt volle Neigung ein Rad kräftig an, mit Gas schneller; bis zur halben Neigung bleiben beide Räder unten.
- **Beschleunigung:** Steht ein angetriebenes Rad auf dem Boden, zieht es sofort und voll, mit beiden Rädern genauso wie mit einem (`PUSH`). Bergauf fast genauso, erst sehr steil deutlich weniger (`HILL`). Nie davon abhängig machen, wie viel Gewicht auf dem Rad liegt.
- **Motor** schiebt nur und bremst nie (`drive`). Ein angetriebenes Vorderrad, das frei dreht, bekommt kaum Kraft, sonst kippt es starke Fahrzeuge nach hinten.
- **Reibung:** Motor und Bremse kippen nur begrenzt (`bite`, `drag`, `poise`). Gas allein und Bremse allein überschlagen nie, auch nicht am Hang, erst Lehnen dazu. Wer im Stand weiter bremst, rollt rückwärts.
- **Landen behält den Schwung** (`glideOn`): Was der Boden schluckt, kommt zu 92 % als Tempo entlang der Linie zurück, weniger, je steiler oder schiefer man landet, nichts bei einem Aufprall fast senkrecht. Nie schneller als vorher (nur beim Einhorn nach einem Salto), und wer bremst, wird langsamer (Test „a landing keeps the swing“).
- **Hüpfer** (auf Wunsch wie in Bike Race, `HOP`, `bounce` in `sim.js`): Kommt man hart auf nur einem Rad auf (ab 4 m/s zur Linie hin), bleibt es einen Augenblick unten, dann hebt das Fahrzeug bis gut 80 cm ab und kippt dabei gerade, sodass danach beide Räder aufsetzen. Auf beiden Rädern, sanft, an Wänden und steilen Hängen nicht. Tempo kostet er nicht.
- **Reifen geben nach** (auf Wunsch, `SINK` in `sim.js`, `sink` in `bikeart.js`): Bei harter Landung drückt sich der Reifen kurz platt. Das sieht man nur, die Physik merkt davon nichts.
- **Federung** haben nur Retro und Sprungfeder, Retro hüpft deshalb nicht. **Eis** (`ice` in `track.js`): fast keine Reibung, nur in den Schneebergen und im Editor. **Geist:** ein Rad über, eins unter der Linie greift besser und ist 20 % schneller (`CLAMP`).
- **Spitzen** (`tips`, `peak`, `star` in `track.js`): Die Linie läuft spitz zu. Treffen Fahrer oder Rahmen die Spitze, ist es ein Sturz, Reifen dürfen darüber, Geist-Fahrzeugen macht sie nichts. Gedacht für Stürze durch Kreise, sonst nur genau geplant, nicht im Editor.
- **Steuerung:** Neigen, links Bremse, rechts Gas. Knöpfe zum Lehnen nur, wenn der Sensor schweigt oder in den Einstellungen gewählt. Gezählt wird der Winkel, um den man das Handy wie ein Lenkrad dreht, egal wie schräg man es hält (`input.js`). Volle Lage bei 36, 50 oder 62 Grad (Stark, Normal, Sanft).

## Fahrzeuge und Ziele
- **Drei Stufen und nicht mehr** (auf Wunsch): 100 PS bis zum BMX, ab dem Blitz 300, nur der Super 350. Der Frosch hat 100, er springt. Gleiche PS heißt auch gleiches Höchsttempo. PS = Kraft mal Höchsttempo (`powerOf`), so steht es in der Garage. Neue Fahrzeuge bekommen eine dieser Stufen und unterscheiden sich nur durch ihre Fähigkeit.
- **Wird ein Fahrzeug langsamer,** bekommt es `slower` (`bikes.js`): Seine Bestzeiten beginnen neu, die Sterne bleiben, die alten Zeiten liegen weiter im Speicher (`renew` in `store.js`).
- Super = der Stärkste, dreht schneller, Geist. Akrobat = dreht schneller. Geist = nur Geist. Ninja = dreht schneller und Geist. Holzbock steigt leicht aufs Hinterrad. Die übrigen haben je eine eigene Fähigkeit, in einem Satz in der Garage (`note`) und bei der ersten Fahrt einmal als Hinweis.
- **Einhorn und Hexe** (auf Wunsch), beide zwischen Ninja und Super: Beim Einhorn gibt ein sauber gelandeter Salto 2,6 m/s Schwung, zwei geben doppelt so viel (`salto`). Die Hexe fliegt in der Luft dahin, wohin der Besenstiel zeigt (`wing`), getragen von höchstens 60 % der Schwerkraft, schneller macht sie das nie.
- **Maßstab ist der Flitzer:** Er muss jede Strecke und jeden Abschnitt schaffen. Andere dürfen an einzelnen Stellen scheitern, das macht den Reiz aus.
- **Jedes Fahrzeug zählt für sich** (`records.js`): auf jeder Strecke eigene Ziele (`goals.js`), Sterne, Bestzeit und ein Gegner im gleichen Fahrzeug (`public/geister/`), in Endlos eine eigene Bestweite und eine eigene Fahrt, die wartet. Auf der Streckenseite steht oben rechts, für welches Fahrzeug die Sterne gelten, ein Tipp darauf wechselt es.
- **Freigeschaltet** wird mit den besten Sternen je Strecke, egal womit gefahren (`sum`). Schafft der Testfahrer eine Strecke mit einem Fahrzeug nicht, gelten dort Ziel und Gegner des Flitzers.
- **Verdiente Sterne bleiben immer.** Ziele werden nur strenger, wenn der Nutzer es will (`record.mjs neu`).

## Strecken und Editor
- **Die Strecke ist eine Linie**, nie eine gefüllte Fläche. Sonst passen die Geist-Fahrzeuge nicht, die nur mit den Rädern aufliegen.
- **Gezeichnete Welten** (`drawn.js`, wie die Community-Strecken des Vorbilds): Kehren, Rückwärtsrollen, Türme, Stürze durch Kreise ohne richtigen Weg, knappe Lücken, Spitzen. Sie dürfen richtig schwer sein. Am schwersten ist **Regenbogen** (`bow.js`, auf Wunsch): fünf kurze Strecken, die Leiste in sechs Farben (`bow` in `track.js`).
- **Kurze Welten** (`short.js`, auf Wunsch): „Bergsee“ und „Venedig“, je fünf Strecken von gut 10 Sekunden mit einer klaren Idee, die sich einmal steigert, von leicht bis knifflig, zum schnellen Nochmal. Umgebaute ältere Strecken stehen in `ways.js`. Alle Formen sind eigene, von Bike Race kommt nur das Fahrgefühl.
- **Tiefster Punkt** jeder festen Strecke mindestens 3 m: Bei null liegt der Rahmen, wer ihn berührt, stürzt.
- **Überblick vor dem Start** (`survey` in `view.js`): Wer eine feste Strecke öffnet, sieht sie gut eine Sekunde ganz, dann fährt die Kamera zum Fahrzeug. Gas geben kürzt ab. Nicht bei „Nochmal“, nicht in Endlos.
- **Editor:** Die Strecke zeichnet man mit dem Finger (Teil `z`, `drawn` in `levels.js`), geglättet, immer nach rechts. Loopings und alles Besondere bleiben fertige Teile.

## Endlos (`endless.js`, `steep.js`, `skill.js`, `trail.js`, `rare.js`)
- **Extrem abwechslungsreich, keine erkennbaren Bausteine:** Alle Maße werden gewürfelt, Abschnitte gehen ineinander über, jede Fahrt hat eine neue Strecke. Dazu wiederkehrende Passagen, Abgründe ohne Sicht auf die Landung, Dunkelheit, Höhlen mit Decke, manchmal zwei Wege (`gabel`).
- **Ein Gemälde bleibt lange** (auf Wunsch): rund 3 km, etwa drei Minuten und damit meist länger als sein Musikstück (`LASTS`), für schnelle Fahrzeuge entsprechend mehr Meter. Es besteht aus Teilen von etwa 350 m (`enter`, `stage`), die man nicht sieht: Danach richten sich Schwierigkeit, Anstiege, Herzen und Leben. Ein Goldrahmen steht nur, wo wirklich etwas anderes beginnt.
- **Schaffbar:** etwa 99 %. Wer mit Vollgas abspringt, kommt noch auf Boden auf (`reach`, `under`). Bergauf höchstens 52 Grad, bergab ist alles erlaubt.
- **Schwerer** wird es durch dichtere Abschnitte, mehr Dunkelheit und schwerere Arten (`late`, `HARD`, `TIGHT`), nicht durch Maße, die niemand schafft. In `HARD` steht nur, wo ein geübter Fahrer wirklich stürzt (gemessen mit `tools/flow.mjs`), nicht was schwer aussieht. Volle Maße ab etwa 1,5 km, am dichtesten ab etwa 3,5 km. Der Anfang ist nicht langweilig (`FIRST`). Leicht und schwer wechseln sich in jedem Teil ab (`WAVE`).
- **Nicht holpern, nicht hängen** (auf Wunsch): keine Wellen unter 4,4 m, sonst schüttelt es nur. Jede Wand hat unten einen runden Fuß und oben genug Platz zum Landen und Anfahren (5 m, besser 9), sonst prallt man gegen die nächste und steht. Neue Arten mit `tools/flow.mjs` messen.
- **Linie mit Schwung:** Gerade Stücke ab 5,5 m werden zu Mulden, Wellen und Schwüngen (`roll`), außer die Art braucht ebenen Boden (`still`). Große Formen wie `achterbahn`, `schalen`, `kuppel`, `kaskade` sind in jedem Teil ein Thema (`BOLD`), Seltenes springt für Überraschungen ein (`TREAT`), von zwei gewürfelten Arten kommt die seltenere (`rarer`). `HOME` sagt, welche Formen zu welchem Gemälde gehören: Damit beginnt es, später kommen die der anderen dazu.
- **Hoch und runter:** Im Ganzen geht es genauso viel hoch wie runter, rund 65 m je Kilometer. In jedem Teil ein Anstieg (`CLIMBS`), meist direkt vor der großen Abfahrt, in zehn Bergformen vom Pass bis zum Gipfelsturm. Die Strecke merkt sich ihre Höhe (`base` in `endless.js`), jeder Anstieg bekommt gesagt, wie hoch er werden soll (`H`). Nach einer langen Abfahrt darf es unter null weitergehen: keine Rahmenkante, kein `Math.max(0, y)`.
- **Berge für starke Fahrzeuge** flacher und oben runder (`brink`, `round` in `steep.js`), sonst fliegen sie viel zu lange.
- **Anlauf** (`lead`): Vor allem, was Tempo braucht (`fast`), geht es nur eben oder bergab, nie über einen Buckel. `pace` macht Landezonen für schnelle Fahrzeuge länger.
- **Lücken** selten: im Schnitt alle 300 m, breite ab 8 m alle 1000 m. Schwerer heißt andere Lücken, nicht mehr davon. Geist-Fahrzeuge treffen sie öfter (`OPEN`, `SELDOM`), sonst kann ihnen nichts passieren.
- **Leben:** drei. Nach einem Sturz geht es am letzten Abschnitt weiter, jeder neue Teil bringt eins zurück („Ein Leben zurück“, `stretch` in `main.js`), außer bei Geist-Fahrzeugen. Mehr als drei (höchstens fünf) nur durch Herzen.
- **Können lohnt sich** (`skill.js`): Über dem leichten Weg liegt ein schwerer, an seinem Ende hängt ein Herz. Wer abrutscht, fährt unten weiter. Dazwischen mindestens 3 m Luft, jede Plattform beginnt mit einer Auffahrt (`on`). Vollgas allein bringt das Herz selten, Übung immer (`tools/hearts.mjs`). Herzen nie fürs bloße Fahren.
- **Gegner** (`trail.js`): Nach einem Sturz fährt der letzte Versuch mit. „Gleiche Strecke“ fährt gegen die eigene beste Fahrt, oben steht der Abstand, Stürze zählen nicht als Zeit. Gemerkt wird nur die letzte Strecke (`store.trip`). Baut dieselbe Nummer nach einer Änderung eine andere Strecke, `EDITION` erhöhen (Test).
- **Entdecken** (wie Minecraft): sehr selten etwas am Himmel (`rare.js`, etwa alle 2 km, das Einhorn fast nie), ruhige Teile (`ruhe`), weit draußen am Ende eines Gemäldes der Riss mit umgekehrten Farben (`riss`), die Musik läuft dabei weiter. Gesammelt unter Fortschritt.
- **Nichts geht verloren:** Die Fahrt bleibt gespeichert (`store.waits`, für jedes Fahrzeug eine: Nummer, Stelle, Leben), bis das letzte Leben weg ist. Es zählen nur Meter, keine Sterne.
- Die Kamera zieht bei hohen Flügen auf (`below`, `follow` in `view.js`), damit man sieht, wo man landet, auch schon beim Steigen, und zeigt bei zwei Wegen beide.

## Gestaltung „Museum“
Regeln, Bedeutung aller Dinge und Studien in `docs/GESTALTUNG.md`. Neues zuerst dort einordnen.
- Jede Welt ist ein echtes, frei nutzbares Gemälde (`gallery.js`), die Strecke eine Goldleiste, die Fahrzeuge Blechspielzeug mit echten Vorbildern (`toys.js`). Nichts Erzeugtes, nichts nachgemalt. Vorher wirkte es künstlich und ohne Charakter.
- **Klare Trennung:** Strecke, Fahrzeug und alles, was man berühren kann, haben eine dunkle Kontur und eine cremefarbene Kante, die Gemälde liegen unter leichtem Dunst. In Graustufen prüfen.
- **Ruhig beim Fahren:** Nur die Räder drehen sich. Ausnahmen, auf Wunsch: der nachgebende Reifen bei harter Landung und der Regenbogen hinter dem Einhorn (`rainbow.js`), nur im Flug, hinter der Strecke und aus einem fertigen Bild. Animationen nur in der Oberfläche, wenn man etwas geschafft hat.
- **Aufgeräumt** (auf Wunsch, „nicht zu überladen“): Auf dem Start stehen nur Fahren, Endlos, Strecken und Garage rechts beim Daumen, oben rechts Sterne und Einstellungen. Auf einer Streckenkarte stehen nur Name und Sterne, Ziel und Bestzeit erst beim Fahren. Seltenes liegt eine Seite tiefer („Mehr“, „Rekorde“), der Editor unter „Eigene“ bei den Strecken. Neues ersetzt etwas oder ordnet sich ein, es bringt keinen weiteren Knopf mit. Eine gelbe Hauptaktion je Seite.
- **Pause und Zurück:** Pfeil, Escape und Zurück-Geste gehen überall genau einen Schritt zurück. Pause hält alles an, danach drei, zwei, eins. Einstellungen gibt es auf dem Start und in der Pause.
- **Fortschritt erleben:** in Endlos ein dünner Balken bis zur nächsten Marke (250 m, 500 m, dann jeder Kilometer), am Ende Zeit, Welten, Saltos, weitester Sprung, Rekorde in Gelb, sonst „Noch 305 m bis zur Bestweite“. Alles zusammen hinter dem Sternezähler (`progress`, `records`).
- **Wörter:** Ziel = Zeit für 3 Sterne, Beste = eigene Bestzeit, Gegner = frühere Fahrt auf der Strecke, immer aus hellem Papier mit dunklem Rand (`pale`). Nochmal = dieselbe feste Strecke, in Endlos „Neue Strecke“ und „Gleiche Strecke“. Spielstand statt Sicherung.

## Ton
- Klassisches Orchester, zu jedem Gemälde ein eigenes Stück (`SCORE` in `songs.js`), in den Menüs die Promenade aus „Bilder einer Ausstellung“. Der Nutzer mag das sehr. Am Tor blendet die Musik über, wer zurückkommt, hört das Stück weiter. „Modern“ sind die sechs alten Songs.
- Der Motor ist eine Aufnahme in vier Drehzahlen mit Gängen (`motor.js`), einzeln abschaltbar: rau, aber nicht laut, nichts Scharfes in den Höhen.
- Musik und Motor werden vor dem ersten Tippen geladen. Ton erlaubt der Browser erst beim Loslassen des Fingers, deshalb hört `sound.js` auch auf `pointerup`.

## Technik
- Reines JavaScript, planck.js, Canvas, esbuild. Keine weiteren Abhängigkeiten ohne Grund. Physik fest mit 120 Schritten je Sekunde, unabhängig vom Bild. In Endlos wird Boden stückweise gelegt und geräumt (`sync` in `sim.js`).
- **Flüssig fahren:** Beim Fahren werden nur fertige Bilder kopiert, keine Linie gezogen. Strecke in Quadraten von 512 Punkten (`cells.js`, `trace.js`), von einem Worker vorausgemalt, höchstens 56 MB. Fahrzeuge sind Stempel (`stamp` in `bikeart.js`), Kleines `put` in `view.js`. Neues immer vorab malen. Die Worker malen mit dem Prozessor (`willReadFrequently`). Kommt das Handy nicht mit, wird das Bild etwas gröber (`ease`).
- **Flüssig laden:** `studio.js` hält gemalte Welten bereit, `painter.js` malt vor, was als Nächstes kommen kann. Darf die Seite keinen Worker starten, malt sie selbst, ein Bild je Einzelbild. Jedes Bild wird sofort einmal mit einem Punkt gezeigt, sonst lädt es der Browser erst beim Ansehen. Am Tor blenden beide Welten ineinander über, ohne Blitz.
- In der Pause wird nichts gezeichnet, gespeichert wird erst, wenn das Menü steht. Pause und Neustart reagieren schon auf die Berührung (`quick`), ein `click` kommt nicht, solange der andere Daumen auf Gas liegt.
- **Listen:** Hochkant ist das Bild gedreht, dann rollt der Browser keine Listen. Das macht `slide.js`; neue Listen und Fenster dort anmelden.
- **Sicherung:** Klarheits eingebettete Seite liest `looping` und legt es in die eigene Nextcloud (`cloud.js`), nur in eine Richtung. Aufgezeichnete Fahrten liegen je Fahrzeug unter `looping-fahrten-<Fahrzeug>` in Kurzform (`tight`, `loose`) und gehören nicht dazu, Zeiten und Sterne schon.
- **Nie ändern:** `localStorage`-Schlüssel `looping`, die Codes `LOOP1` und `LOOPING1`, `id`, Form und Höhe fertiger Strecken (daran hängen Bestzeiten und Fahrten). Muss es doch sein, bekommt die Strecke `rev`: Die Bestzeit beginnt neu, die Sterne bleiben.
- **Neue Welten nur hinten anfügen.** Jede braucht eine Zeile in `GALLERY` (`gallery.js`), ein Bild in `public/art/` und `public/art/klein/` und ein Stück in `SCORE`.
- Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.

## Prüfen
- Vor jedem Commit: `npm test`, `npm run build:pages`.
- Oberfläche: `node tools/look.mjs` (Kontrast, Schriftgrößen, Tippziele, eine Hauptaktion).
- Strecken oder Physik: `tools/check.mjs`. Nach Änderungen an der Physik passen die gelernten Fahrten nicht mehr: `tools/scout.mjs` für alle Strecken (45 s je Strecke, in vier Teilen gleichzeitig), dann `tools/record.mjs`. Danach fahren alle Fahrzeuge alle Strecken: `tools/ghosts.mjs ride` (4,5 s je Fahrt), was `odd` als zu langsam nennt, noch einmal mit 20 s, dann `write neu:<schneller gewordene Fahrzeuge>`, nur deren Ziele werden strenger (gut eine Stunde auf vier Kernen). Hat sich nur eine Strecke geändert, genügt `ride` mit ihrer `id`.
- Endlos: jede neue Art in `KINDS` mit `tools/endless.mjs`, danach `tools/flow.mjs`, `tools/risk.mjs` und `tools/journey.mjs` (der vierte Wert sagt, wie viele Teile schon hinter einem liegen). „STUCK“ darf mit dem Flitzer nicht vorkommen.

## Wo steht was
- `README.md`: Steuerung, was es gibt, Werkzeuge, Quellen der Bilder und Musik
- `docs/GESTALTUNG.md`: Bedeutung aller Dinge, Farben und Wörter, Studien
- `docs/ENTSCHEIDUNGEN.md`: Entscheidungen, Verworfenes, frühere Fehler. **Vor einer Änderung den Abschnitt zum Bereich lesen.**
