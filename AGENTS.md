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
- Kaum Loopings: Man fährt nur mit Gas durch. Höchstens in vier Strecken, in Endlos sehr selten. Keine Wippen in Endlos.
- Kein Farbkasten: Jedes Fahrzeug hat vier fertige, passende Designs (`LOOKS` in `toys.js`).
- Keine Serien, Tagesziele, Münzen. Nie ein Hinweis, was bei den Entdeckungen fehlt, nur Schatten.
- Keine NCS-Musik, kein 8-Bit. Nur Aufnahmen und Bilder, die nachweislich gemeinfrei oder CC0 sind, mit Quelle.

## Fahrgefühl (`sim.js`, `bikes.js`)
- **Tempo der Welt** (`PACE` in `bikes.js`): 1, also wie die Physik rechnet. 1,3 wie in Bike Race war da und war zu schnell zum Beherrschen. Was der Fahrer in Sekunden erlebt, zählt in `STEP`, nicht in `DT`. Ändert sich `PACE`, rechnet `today` in `store.js` die Bestzeiten um.
- **Drehung** (auf Wunsch einheitlich): In der Luft sagt allein das Handy, wie schnell es dreht: halbe Neigung halb so schnell, vor wie zurück, gleich mit und ohne Gas oder Bremse, bei allen Fahrzeugen dasselbe (360 Grad in etwa 1,2 s). Nur der Super dreht schneller (0,9 s), das BMX am schnellsten (0,7 s). Sie beginnt weich (0,11 s, `EASE`) und hört schnell auf (0,07 s, `HALT`). Am Boden hebt volle Neigung ein Rad kräftig an, mit Gas schneller; bis zur halben Neigung bleiben beide Räder unten. Ein Geist kann sich um ein Rad, das an der Linie hängt, ganz herumschwingen (Test).
- **Beschleunigung:** Angetrieben ist nur das Hinterrad, außer bei Fahrzeugen mit `front`. Steht es auf dem Boden, zieht es sofort und voll (`PUSH`). Bergauf fast genauso, erst sehr steil deutlich weniger (`HILL`). Nie davon abhängig machen, wie viel Gewicht auf dem Rad liegt.
- **Motor** schiebt nur und bremst nie (`drive`). Ein angetriebenes Vorderrad, das frei dreht, bekommt kaum Kraft, sonst kippt es starke Fahrzeuge nach hinten.
- **Bremse** wirkt auf beide Räder, auch in der Luft bleiben sie stehen. **Reibung:** Motor und Bremse kippen nur begrenzt (`bite`, `drag`, `poise`). Gas allein und Bremse allein überschlagen nie, auch nicht am Hang, erst Lehnen dazu. Wer im Stand weiter bremst, rollt rückwärts.
- **Landen behält den Schwung** (`glideOn`): Was der Boden schluckt, kommt zu 92 % als Tempo entlang der Linie zurück, weniger, je steiler oder schiefer man landet, nichts bei einem Aufprall fast senkrecht. Nie schneller als vorher (nur beim Einhorn nach einem Salto), und wer bremst, wird langsamer (Test „a landing keeps the swing“).
- **Hüpfer** (auf Wunsch, `HOP`, `bounce` in `sim.js`): nur, wenn man schnell auf einem Rad aufkommt. Es zählt das Tempo entlang der Linie (ab 7 m/s, voll ab 17), nicht die Fallhöhe: Wer tief und langsam fällt, bleibt unten. Dabei kippt das Fahrzeug gerade, sodass danach beide Räder aufsetzen. Auf beiden Rädern, an Wänden und steilen Hängen nicht. Tempo kostet er nicht.
- **Reifen geben nach** (auf Wunsch, `SINK` in `sim.js`, `sink` in `bikeart.js`): Bei harter Landung drückt sich der Reifen kurz platt. Das sieht man nur, die Physik merkt davon nichts.
- **Nur die Reifen dürfen die Strecke berühren** (auf Wunsch, `contact` und `astride` in `sim.js`): Kommt Rahmen oder Fahrer an die Linie oder gerät sie zwischen die Räder, ist es sofort ein Sturz. Dazwischen fahren können nur Geist-Fahrzeuge, das ist ihr Vorteil. Der Käfig des Buggys darf aufsetzen, lose Klötze schaden nicht.
- **Federung** hat nur die Sprungfeder. Sie hat einen Anschlag (`stops`), damit nach tiefem Fall nicht der Rahmen aufsetzt. **Eis** (`ice` in `track.js`): fast keine Reibung, nur in den Schneebergen und im Editor. **Geist:** ein Rad über, eins unter der Linie greift besser und ist 20 % schneller (`CLAMP`).
- **Spitzen und Kreise sind normale Strecke** (auf Wunsch): gleiche Leiste, gleiches Aussehen, nichts Rotes, nichts Buntes. Die Spitze ist nur so spitz geformt (`tips`, `peak`, `star` in `track.js`), dass sie den Fahrer aufspießt. Reifen dürfen darüber, Geist-Fahrzeugen macht sie nichts. Selten und genau geplant, nicht im Editor.
- **Steuerung:** Neigen, links Bremse, rechts Gas. Knöpfe zum Lehnen nur, wenn der Sensor schweigt oder in den Einstellungen gewählt. Gezählt wird der Winkel, um den man das Handy wie ein Lenkrad dreht, egal wie schräg man es hält (`input.js`). Volle Lage bei 36, 50 oder 62 Grad (Stark, Normal, Sanft).

## Fahrzeuge und Ziele
- **Nur, was man anders fahren muss** (auf Wunsch von 23 auf 14 gekürzt): Jedes Fahrzeug braucht eine eigene Fähigkeit, die man nach anderthalb Sekunden sieht. Ein neues Aussehen ist ein Design, kein Fahrzeug. Entfernte stehen in `PAST` (`bikes.js`): Ihre Zeiten, Sterne und Fahrten zählen weiter, was wartet, geht an den Nachfolger.
- **Drei Stufen und nicht mehr** (auf Wunsch): 100 PS, dazu zwei mit 300 (Blitz, Rakete) und der Super mit 350. Gleiche PS heißt auch gleiches Höchsttempo. PS = Kraft mal Höchsttempo (`powerOf`), so steht es in der Garage. Neue Fahrzeuge bekommen 100 und unterscheiden sich nur durch ihre Fähigkeit.
- **Wird ein Fahrzeug langsamer,** bekommt es `slower` (`bikes.js`): Seine Bestzeiten beginnen neu, die Sterne bleiben, die alten Zeiten liegen weiter im Speicher (`renew` in `store.js`).
- Flitzer = der Klassiker. Super = der Stärkste, dreht schneller, Geist. Geist = nur Geist. Die übrigen haben je eine eigene Fähigkeit, in einem Satz in der Garage (`note`) und bei der ersten Fahrt einmal als Hinweis.
- **Einhorn und Hexe** (auf Wunsch): Beim Einhorn gibt ein sauber gelandeter Salto 2,6 m/s Schwung, zwei geben doppelt so viel (`salto`). Die Hexe fliegt in der Luft dahin, wohin der Besenstiel zeigt (`wing`), getragen von höchstens 60 % der Schwerkraft, schneller macht sie das nie.
- **Kanone** (auf Wunsch, die vorletzte Belohnung): Wer in der Luft neu auf die Bremse drückt, schießt einmal je Sprung nach hinten und fliegt schneller dahin, wohin die Nase zeigt (`shot`), höchstens mit dem 1,35-fachen Höchsttempo. Sie hat 100 PS wie alle anderen.
- **Maßstab ist der Flitzer:** Er muss jede Strecke und jeden Abschnitt schaffen. Andere dürfen an einzelnen Stellen scheitern, das macht den Reiz aus.
- **Zwei Zeiten je Strecke** (auf Wunsch, `records.js`, `leadOf`): eine für alle mit 100 PS, gesetzt vom Flitzer, eine für die stärkeren, gesetzt vom Blitz (`goals.js`, `public/geister/blitz.json`). Ziel, Sterne, Bestzeit, Gegner und Bestweite in Endlos gelten für die ganze Gruppe. Gespeichert wird weiter je Fahrzeug. Auf der Streckenseite steht oben rechts, für welches Fahrzeug die Sterne gelten, ein Tipp darauf wechselt es.
- **Ziele misst ein Fahrer mit menschlicher Hand** (auf Wunsch, `tools/fair.mjs`): Er übt jede Strecke, drei Sterne gibt es für das, was er in etwa einem von sieben Versuchen schafft. Vorher war es eine Formel, und die Ziele waren sehr verschieden schwer. Kommt er kaum je an, bleibt das Ziel locker. Abkürzungen (`CUT`) zählen dafür nicht.
- **Meisterzeit** (auf Wunsch, `goals.mjs`): die Zeit des Testfahrers plus 3 %. Man sieht sie erst mit drei Sternen, dann ist sie das nächste Ziel. Wer sie schafft, behält dort goldene Sterne (`m`). Sie schaltet nichts frei und bringt keinen eigenen Knopf mit.
- **Freigeschaltet** wird mit den besten Sternen je Strecke, egal womit gefahren (`sum`). Reihenfolge nach Können (auf Wunsch): Ist ein Fahrzeug bei gleichen Zielen besser als andere, kommt es später dran, statt schwächer zu werden. Ganz zum Schluss kommen Blitz, Super, Kanone und Rakete (200 bis 320 von 390 Sternen). Was mit den alten Zahlen (`was`) schon offen war, bleibt offen, nur die starken nicht (`open`, `has`).
- **Verdiente Sterne bleiben immer.** Ziele werden nur strenger, wenn der Nutzer es will (`fair.mjs write`). Einmal hat er alles auf Anfang gewünscht (`begin` in `store.js`, Marke `neu`): Der Stand davor liegt unberührt in `looping-vorher`, eigene Strecken und Einstellungen blieben. Eingefügte alte Spielstände werden nicht zurückgesetzt.

## Strecken und Editor
- **Die Strecke ist eine Linie**, nie eine gefüllte Fläche. Sonst passen die Geist-Fahrzeuge nicht, die nur mit den Rädern aufliegen.
- **Die Gemälde hängen von leicht nach schwer** (`HANGING` in `levels.js`, gemessen mit `tools/hang.mjs`), dazwischen immer wieder eins, in dem Gas allein nicht reicht. „Weiter“ und der Start folgen dieser Reihe. Die Nummern der Welten ändern sich dabei nie.
- **Gas allein darf nicht überall reichen:** Die fünf Strecken zu „Komposition“ (`lean.js`) verlangen Lehnen und Loslassen (Test). Neue Strecken auch.
- **Gezeichnete Welten** (`drawn.js`, wie die Community-Strecken des Vorbilds): Kehren, Rückwärtsrollen, Türme, Stürze durch Kreise ohne richtigen Weg, knappe Lücken, Spitzen. Sie dürfen richtig schwer sein. Am schwersten ist **Regenbogen** (`bow.js`, auf Wunsch): fünf kurze Strecken, die Leiste in sechs Farben (`bow` in `track.js`).
- **Kurze Welten** (`short.js`, `opus.js`, auf Wunsch): „Bergsee“, „Venedig“, „Gefallener Engel“, „Toledo“ und „Stierkampf“, je fünf Strecken von gut 10 Sekunden mit einer klaren Idee, die sich einmal steigert, von leicht bis knifflig, zum schnellen Nochmal. Umgebaute ältere Strecken stehen in `ways.js`. Alle Formen sind eigene, von Bike Race kommt nur das Fahrgefühl.
- **Nichts versperrt den Weg** (Test): Keine Linie geht durch eine andere, und keine liegt vor der unsichtbaren Wand hinter dem Start.
- **Tiefster Punkt** jeder festen Strecke mindestens 3 m: Bei null liegt der Rahmen, wer ihn berührt, stürzt.
- **Im Ziel** (auf Wunsch, `home` in `sim.js`): Von der linken unteren Ecke des Gemäldes aus zählt alles rechts davon und darüber, auch hoch darüber hinweg. Wer darunter vorbeifällt, ist nicht im Ziel. Nur wo der Weg selbst über dem Ziel vorbeiführt (`round` in `track.js`, sieben Strecken), zählt allein das Gemälde.
- **Überblick vor dem Start** (`survey` in `view.js`): Wer eine feste Strecke öffnet, sieht sie gut eine Sekunde ganz, dann fährt die Kamera zum Fahrzeug. Gas geben kürzt ab. Nicht bei „Nochmal“, nicht in Endlos.
- **Editor:** Die Strecke zeichnet man mit dem Finger (Teil `z`, `drawn` in `levels.js`), geglättet, immer nach rechts. Loopings und alles Besondere bleiben fertige Teile.

## Rennen (`cup.js`, `pairs.js`)
- **Jedes Mal ein anderes** (auf Wunsch): fünf Strecken aus fünf Gemälden, von leicht nach schwer. Gewürfelt wird nur, was die Fahrzeuge auf der Strecke schaffen (`PAIRS`, gemessen mit `tools/pairs.mjs`).
- **Fahrzeug wählen** (auf Wunsch): vor jeder Strecke zwei zur Wahl, immer mit gleich viel PS (`offers`), jedes nur einmal je Rennen (`free`). Darüber sieht man die ganze Strecke (`openPick`). Die Gegner fahren immer dasselbe wie man selbst, darum bringt ein starkes keinen Vorteil.
- **Drei Versuche je Strecke, die beste Zeit zählt** (auf Wunsch, `tried`): Die Uhr beginnt jedes Mal bei null. Sobald eine Zeit da ist, darf man weitergehen oder noch einmal fahren. Ohne Zeit nach drei Versuchen ist man dort Letzter. „Neu starten“ kostet einen Versuch, das Spiel zu verlassen keinen.
- **Drei Gegner mit Charakter** (auf Wunsch, `WHO`): Die Direktorin ist schnell und stürzt am häufigsten, der Maler ist mal großartig, mal schlecht, der Wärter gleichmäßig und fast immer sicher. Sie fahren als Schatten die gelernte Fahrt von Flitzer oder Blitz, gestreckt auf ihre Zeit. Nach den letzten fünf Rennen werden sie etwas schneller oder langsamer, nie mitten in einem Rennen.
- **Punkte** 5, 3, 2, 1 je Strecke, im Finale doppelt (auf Wunsch). Bei Gleichstand zählt das Finale.
- Jede Ankunft zählt auch als gewöhnliche Fahrt (Sterne, Bestzeit). Ein angefangenes Rennen wartet (`store.cup`), auch zwischen den Versuchen. „Gleiches Rennen“ fährt auch gegen den eigenen letzten Lauf.
- **Plaketten** (auf Wunsch, `plates` in `store.cups`): Wer ein Rennen gewinnt, dessen Sieg hängt als Messingschild am Gemälde des Finales, zu sehen unter „Strecken“. Es gibt 26. Das Finale wird zuerst gewürfelt und geht am liebsten dorthin, wo noch keine hängt (`hung` in `draw`). Gezählt werden nur die, die man hat.
- Karte ganz links unter „Strecken“, beim Rollen immer sichtbar. Kein Knopf auf dem Start, keine Belohnung, die verfällt.

## Endlos (`endless.js`, `steep.js`, `skill.js`, `trail.js`, `rare.js`)
- **Das Spiel erfindet die Strecke selbst** (auf Wunsch, `invent.js`): Mehr als die Hälfte sind Linien, die es Strich für Strich zieht. Ein paar Striche ergeben ein Motiv, das ein paarmal verändert wiederkommt, dann kommt ein neues, jeder Teil hat seine Handschrift. Dazu gebaute Formen mit gewürfelten Maßen (`KINDS`). Keine erkennbaren Bausteine, jede Fahrt eine neue Strecke, für alle Fahrzeuge dieselbe Art.
- **Nur Strecke** (auf Wunsch): alles besteht aus Linien, auch Kreise und Spitzen. Lose Klötze dürfen sein, Wippen nicht.
- **Große Stellen** (`grand.js`), in jedem zweiten Teil eine, reihum: der Riesensturz, die lange Auffahrt, der Spitzberg, die Stelle, an der es rückwärts weitergeht, die Riesenbahn (ein Sturz, dessen Schwung über ganze Hügel trägt) und die Riesenkugeln, über die man fährt oder unter denen man hindurchtaucht (beide auf Wunsch). Der Riesensturz ist kein bloßer Fall, das war langweilig: ein Turm mit Stockwerken aus Rampen, Trichtern, Kreisen und schwebenden Linien (`STOREYS`), zwischen zwei Wänden, sodass ihn niemand überspringt. Wer langsam macht, kommt beim ersten Mal in rund drei von vier Fällen heil hinunter, mit Vollgas in einem von drei. Neben den Kreisen und unter jedem Linienende ist Platz für ein ganzes Fahrzeug, sonst verkeilt man sich.
- **Ein Gemälde bleibt lange** (auf Wunsch), **und endet mit seinem Musikstück** (`hear` in `endless.js`, `left` in `songs.js`): nach zweieinhalb bis fünf Minuten, kurze Stücke laufen zweimal. Ist das Stück aus und das Tor noch nicht da, spielt nach fünf Sekunden die Promenade. Wo die Tore standen, merkt sich die Fahrt (`turns`), sonst wäre „Gleiche Strecke“ nicht gleich. Ohne Musik kommt das Tor nach rund 2,3 km (`LASTS`). Ein Gemälde besteht aus Teilen von etwa 500 m (`enter`, `stage`), die man nicht sieht: Danach richten sich Schwierigkeit, Anstiege und Herzen. Ein Goldrahmen steht nur, wo etwas anderes beginnt.
- **Schaffbar:** etwa 99 %. Bergauf höchstens 52 Grad, bergab ist alles erlaubt.
- **In Lücken fällt man nicht mit Vollgas** (auf Wunsch): Wer mit Vollgas abspringt, kommt noch auf Boden auf (`reach`, `under`), Löcher sind schmal, dahinter ist Platz. Mit `tools/gaps.mjs` nachmessen. Lücken bleiben selten, im Schnitt alle 300 m. Geist-Fahrzeuge treffen sie öfter (`OPEN`, `SELDOM`), sonst kann ihnen nichts passieren.
- **Schwerer** wird es durch wildere Linien, dichtere Abschnitte, mehr Dunkelheit und schwerere Arten (`late`, `HARD`, `TIGHT`), nicht durch Maße, die niemand schafft. In `HARD` steht nur, wo ein geübter Fahrer wirklich stürzt (gemessen mit `tools/flow.mjs`). Volle Maße ab etwa 1,5 km, am dichtesten ab etwa 3,5 km. Leicht und schwer wechseln sich in jedem Teil ab (`WAVE`).
- **Passt sich ein wenig an** (auf Wunsch, `headStart`): Der Schnitt der letzten fünf Fahrten entscheidet, wie weit fortgeschritten es sich von Anfang an fährt, höchstens drei Teile. Es wird auch wieder leichter.
- **Nicht holpern, nicht hängen** (auf Wunsch): keine Wellen unter 4,4 m, sonst schüttelt es nur. Jede Wand hat unten einen runden Fuß und oben genug Platz zum Landen und Anfahren (5 m, besser 9). Keine Linie darf durch eine andere ragen (Test). Neue Arten mit `tools/flow.mjs` messen.
- **Linie mit Schwung:** Gerade Stücke ab 5,5 m werden zu Mulden, Wellen und Schwüngen (`roll`), außer die Art braucht ebenen Boden (`still`). Von zwei gewürfelten Arten kommt die seltenere (`rarer`). `HOME` sagt, welche Formen zu welchem Gemälde gehören: Damit beginnt es, später kommen die der anderen dazu.
- **Weit hinauf und weit hinunter** (auf Wunsch): Im Mittel geht es über rund zwei Kilometer genauso viel hoch wie runter, etwa 60 m je Kilometer. Dazwischen führt eine Tour bis zu 95 m über oder unter die Ausgangshöhe (`TOUR`, `base`). Es darf unter null weitergehen: keine Rahmenkante, kein `Math.max(0, y)`.
- **Berge für starke Fahrzeuge** flacher und oben runder (`brink`, `round` in `steep.js`), sonst fliegen sie viel zu lange.
- **Anlauf** (`lead`): Vor allem, was Tempo braucht (`fast`), geht es nur eben oder bergab, nie über einen Buckel. `pace` macht Landezonen für schnelle Fahrzeuge länger.
- **Anderer Boden** (auf Wunsch): ab und zu Eis, schmale Stege und Stücke mit weniger Schwerkraft (`leicht`), die durch einen Rahmen beginnen und enden.
- **Leben:** drei. Nach einem Sturz geht es am letzten Abschnitt weiter, jeder Kilometer bringt eins zurück („Ein Leben zurück“, `stretch` in `main.js`), außer bei Geist-Fahrzeugen. Mehr als drei (höchstens fünf) nur durch Herzen.
- **Können lohnt sich** (`skill.js`): Über dem leichten Weg liegt ein schwerer, an seinem Ende hängt ein Herz. Wer abrutscht, fährt unten weiter. Dazwischen mindestens 3 m Luft, jede Plattform beginnt mit einer Auffahrt (`on`). Vollgas allein bringt das Herz selten, Übung immer (`tools/hearts.mjs`). Herzen nie fürs bloße Fahren.
- **Immer ein Gegner** (auf Wunsch, `mate.js`): Auf neuen Strecken fährt Direktorin, Maler oder Wärter als Schatten mit, mit demselben Fahrzeug und derselben Physik, und stürzt auch. Er beginnt immer dort, wo man selbst beginnt, und wartet, wenn er weit vorn ist. Wer ihn 90 m abhängt, trifft am nächsten Teil den nächsten. Wie gut er fährt (`form` in `store.js`), folgt den letzten Duellen, nie mitten in einem. Er ändert nichts an der eigenen Fahrt (Test). Mit „Gegner: Aus“ fährt er nicht, auf „Gleiche Strecke“ nur, wenn es keine eigene Fahrt gibt. Ist das Handy zu langsam, geht er zuerst (`ease`).
- **Eigene Fahrten als Gegner** (`trail.js`): Nach einem Sturz fährt der letzte Versuch mit, neben dem Gegner blasser. „Gleiche Strecke“ fährt gegen die eigene beste Fahrt, oben steht der Abstand, Stürze zählen nicht als Zeit. Gemerkt wird nur die letzte Strecke (`store.trip`). Baut dieselbe Nummer nach einer Änderung eine andere Strecke, `EDITION` erhöhen (Test).
- **Entdecken** (wie Minecraft): sehr selten etwas am Himmel (`rare.js`, etwa alle 2 km, das Einhorn fast nie), ruhige Teile (`ruhe`), weit draußen am Ende eines Gemäldes der Riss mit umgekehrten Farben (`riss`), die Musik läuft dabei weiter. Gesammelt unter Fortschritt.
- **Nichts geht verloren:** Die Fahrt bleibt gespeichert (`store.waits`, für jedes Fahrzeug eine: Nummer, Stelle, Leben), bis das letzte Leben weg ist. Es zählen nur Meter, keine Sterne.
- Die Kamera zieht bei hohen Flügen auf (`below`, `follow` in `view.js`), damit man sieht, wo man landet, auch schon beim Steigen, und zeigt bei zwei Wegen beide.

## Zur Musik (`bars.js`, `notes.js`, `concert.js`, `sing.js`, `scores.js`)
- **Ein eigener Modus, Endlos bleibt davon unberührt** (auf Wunsch): letzte Karte bei jedem Gemälde unter „Strecken“.
- **Zuerst die goldenen Leisten** (auf Wunsch, der Nutzer mag das sehr, `bars.js`): Einmal tippen, dann fährt es von selbst. Jeder Ton ist eine Leiste und wird genau auf den Schlag getroffen, dazwischen fliegt man. Nichts wird simuliert: Jeder Flug ist ein echter Wurf, ausgerechnet vor dem Start.
- Die Fahrt zum Bergkönig ist von Hand gesetzt (`forms` in `notes.js`). Bei allen anderen würfelt `invent`.
- **Gleiche Musik, gleiche Figur** (auf Wunsch, einheitlich und harmonisch): Kommt eine Stelle wieder (`AGAIN` in `notes.js`), kommt dieselbe Figur wieder. Sonst entscheidet die Melodie (`MEANS`): steigt sie, geht es hinauf, fällt sie, hinunter, hin und her ist Tunnel oder Kette, laut überschlägt sich, leise rollt, ein langer Ton ist ein Salto. Gewürfelt wird je Fahrt nur, welche Figur wofür steht.
- **Trotzdem abwechslungsreich** (auf Wunsch): elf Arten (`KINDS`), dazu Saltos. In `LEDGER` stehen je Stück sechs von 240 Würfen, sauber auch mit langen Fahrzeugen, möglichst einheitlich und untereinander verschieden. Ändert sich etwas an `bars.js`, neu suchen: `tools/bars.mjs find`.
- **„Selbst fahren“** steht am Ende und in der Pause: eine durchgehende Linie ohne Lücken und Klötze, bergauf wie überall höchstens 52 Grad (`concert.js`). Höher heißt bergauf, ein Schlag ist ein Knick, bei lauten Tönen springt man. Keine Sterne, keine Leben: Nach einem Sturz geht es dort weiter, wo die Musik gerade ist.
- **Das Stück beginnt mit dem Gas und endet im Ziel.** Es läuft auch, wenn die Musik aus ist, sonst hätte der Modus keinen Sinn. Pause hält es an.
- **Im Takt bleiben, wenn man selbst fährt:** Niemand fährt schneller als `FAST`, die Linie hilft ein wenig nach (`sway`), und wer weit daneben liegt, bekommt die Strecke außerhalb des Bildes neu gezeichnet (`meet`). Gemessen mit `tools/concert.mjs`: Auch wer nicht genau fährt, muss deutlich mehr Schläge treffen als durch Zufall (Test).
- **Neues Stück:** Melodie mit `tools/melody.py`, Töne für die Leisten mit `tools/beats.py`, Wiederholungen mit `tools/again.py` auslesen, Länge, Name und Komponist in `scores.js`.

## Gestaltung „Museum“
Regeln, Bedeutung aller Dinge und Studien in `docs/GESTALTUNG.md`. Neues zuerst dort einordnen.
- **Nachts im Museum** (auf Wunsch edel und ruhig, „wie Apple“): eine dunkle Wand, Licht nur dort, wo etwas hängt. Messing ist der nächste Schritt, Glas kann man drücken, Schrift ohne Fläche sagt nur etwas. Eine Schrift (Source Serif 4), zwei Stärken, drei Texttöne.
- **Das Bild entsteht beim Fahren** (`ground.js`): Jedes Gemälde ist dunkel untermalt und bekommt Farbe, wo man fährt. In der Galerie ist es so weit gemalt, wie man Strecken darin geschafft hat.
- Jede Welt ist ein echtes, frei nutzbares Gemälde (`gallery.js`), die Strecke eine Messingschiene, die Fahrzeuge lackiertes Blechspielzeug mit echten Vorbildern (`toys.js`). Kein Gemälde ist erzeugt oder nachgemalt. Rahmen, Wand und Podest sind eigene Bilder aus einem 3D-Programm.
- **Klare Trennung:** Die Schiene ist die hellste durchgehende Linie im Bild, Fahrzeug und alles Berührbare haben eine feine dunkle Kontur. In Graustufen prüfen.
- **Ruhig beim Fahren:** Nur die Räder drehen sich. Ausnahmen, auf Wunsch: der nachgebende Reifen bei harter Landung, das Rauchwölkchen der Kanone und der Regenbogen hinter dem Einhorn (`rainbow.js`), nur im Flug, hinter der Strecke und aus einem fertigen Bild. Animationen nur in der Oberfläche, wenn man etwas geschafft hat.
- **Aufgeräumt** (auf Wunsch, „nicht zu überladen“): Auf dem Start stehen nur Fahren, Endlos, Strecken und Garage rechts beim Daumen, oben rechts Sterne und Einstellungen. Auf einer Streckenkarte stehen nur Name und Sterne, Ziel und Bestzeit erst beim Fahren. Seltenes liegt eine Seite tiefer („Mehr“, „Rekorde“), der Editor unter „Eigene“ bei den Strecken. Neues ersetzt etwas oder ordnet sich ein, es bringt keinen weiteren Knopf mit. Beim Fahren steht unten links klein, welches Gemälde man sieht und welches Stück läuft (auf Wunsch, `label` in `main.js`). Eine Hauptaktion aus Messing je Seite.
- **Pause und Zurück:** Pfeil, Escape und Zurück-Geste gehen überall genau einen Schritt zurück. Pause hält alles an, danach drei, zwei, eins. Einstellungen gibt es auf dem Start und in der Pause.
- **Fortschritt erleben:** in Endlos ein dünner Balken bis zur nächsten Marke (250 m, 500 m, dann jeder Kilometer), am Ende Zeit, Welten, Saltos, weitester Sprung, Rekorde in Messing, sonst „Noch 305 m bis zur Bestweite“. Alles zusammen hinter dem Sternezähler (`progress`, `records`).
- **Wörter:** Ziel = Zeit für 3 Sterne, Beste = eigene Bestzeit, Gegner = wer als Schatten mitfährt, eine frühere Fahrt oder einer der drei aus dem Museum, immer unlackiert, hell und mit dunklem Rand (`pale`). Nochmal = dieselbe feste Strecke, in Endlos „Neue Strecke“ und „Gleiche Strecke“. Spielstand statt Sicherung.

## Ton
- Klassisches Orchester, zu jedem Gemälde ein eigenes Stück (`SCORE` in `scores.js`), in den Menüs die Promenade aus „Bilder einer Ausstellung“. Der Nutzer mag das sehr. Am Tor blendet die Musik über, wer zurückkommt, hört das Stück weiter. „Modern“ sind die sechs alten Songs.
- Der Motor ist eine Aufnahme in vier Drehzahlen mit Gängen (`motor.js`), einzeln abschaltbar: rau, aber nicht laut, nichts Scharfes in den Höhen.
- Musik und Motor werden vor dem ersten Tippen geladen. Ton erlaubt der Browser erst beim Loslassen des Fingers, deshalb hört `sound.js` auch auf `pointerup`.

## Programmieren mit Claude Code und Codex
- **Einstieg.** Zweig, lokale Änderungen, betroffene Aufrufer und Tests prüfen. Fremde Arbeit erhalten. Bei größeren Änderungen vorab knapp festlegen, woran Erfolg und ein möglicher Irrtum erkennbar sind.
- **Umsetzung.** Bestehende Muster nutzen. Die Ursache mit einer überschaubaren Änderung beheben, einschließlich Fehlerpfad. Umbauten und neue Abhängigkeiten nur mit konkretem Nutzen für die Aufgabe.
- **Gegenprobe.** Fehler möglichst vorab nachstellen. Sollwert unabhängig bestimmen, gezielt testen, dann die Projektprüfungen ausführen. Tests nie für ein grünes Ergebnis abschwächen. Abschließend den gesamten Diff auf Nebenwirkungen, fremde Dateien und vertrauliche Daten prüfen.
- **Früh hinweisen.** Bei erheblichen Risiken, widersprüchlichen Anforderungen oder fehlenden Belegen kurz Auswirkung und Empfehlung nennen. Bestehende Fehler von neuen trennen. Nur bei relevanten offenen Entscheidungen oder nötiger Freigabe nachfragen.
- **Kontext.** Nur relevante Ausschnitte laden. Nach zwei Fehlversuchen am selben Problem die Annahmen neu prüfen und bei Bedarf einen frischen Chat anbieten. Übergabe mit Ziel, Zweig und Commit, lokalen Änderungen, kleinstem Beispiel, Prüfstand und nächstem Schritt. Den Chat nie eigenmächtig leeren.
- **Beispiel.** Bei abweichenden Fahrten Strecke, Fahrzeug, Eingabefolge und Node-Version festhalten. Zuerst mit der Node-Version aus `.github/workflows/deploy.yml` vergleichen. Bei `tafel5` fiel der Streckentest lokal unter Node 24 durch und bestand unter Node 22. Keine Zielzeit an einen unerklärten Unterschied anpassen.

## Technik
- Reines JavaScript, planck.js, Canvas, esbuild. Keine weiteren Abhängigkeiten ohne Grund. Physik fest mit 120 Schritten je Sekunde, unabhängig vom Bild. In Endlos und zur Musik (`grows`) wird Boden stückweise gelegt und geräumt (`sync` in `sim.js`).
- **Flüssig fahren:** Beim Fahren werden nur fertige Bilder kopiert, keine Linie gezogen. Strecke in Quadraten von 512 Punkten (`cells.js`, `trace.js`), von einem Worker vorausgemalt, höchstens 56 MB. Fahrzeuge sind Stempel (`stamp` in `bikeart.js`), Kleines `put` in `view.js`. Neues immer vorab malen. Die Worker malen mit dem Prozessor (`willReadFrequently`). Kommt das Handy nicht mit, wird das Bild etwas gröber (`ease`).
- **Flüssig laden:** `studio.js` hält gemalte Welten bereit, `painter.js` malt vor, was als Nächstes kommen kann. Darf die Seite keinen Worker starten, malt sie selbst, ein Bild je Einzelbild. Jedes Bild wird sofort einmal mit einem Punkt gezeigt, sonst lädt es der Browser erst beim Ansehen. Am Tor blenden beide Welten ineinander über, ohne Blitz.
- In der Pause wird nichts gezeichnet, gespeichert wird erst, wenn das Menü steht. Jeder Knopf gibt schon bei der Berührung nach (`press.js`), Pause und Neustart wirken auch gleich (`quick`), ein `click` kommt nicht, solange der andere Daumen auf Gas liegt.
- **Listen:** Hochkant ist das Bild gedreht, dann rollt der Browser keine Listen. Das macht `slide.js`; neue Listen und Fenster dort anmelden.
- **Sicherung:** Klarheits eingebettete Seite liest `looping` und legt es in die eigene Nextcloud (`cloud.js`), nur in eine Richtung. Aufgezeichnete Fahrten liegen je Fahrzeug unter `looping-fahrten-<Fahrzeug>` in Kurzform (`tight`, `loose`) und gehören nicht dazu, Zeiten und Sterne schon.
- **Nie ändern:** `localStorage`-Schlüssel `looping`, die Codes `LOOP1` und `LOOPING1`, `id`, Form und Höhe fertiger Strecken (daran hängen Bestzeiten und Fahrten). Muss es doch sein, bekommt die Strecke `rev`: Die Bestzeit beginnt neu, die Sterne bleiben.
- **Neue Welten nur hinten anfügen.** Jede braucht eine Zeile in `GALLERY` (`gallery.js`), ein Bild in `public/art/` und `public/art/klein/` und ein Stück in `SCORE` mit Länge, Name und Melodie (`scores.js`), dazu ihren Platz in `HANGING`.
- Alle Apps unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.

## Prüfen
- Vor jedem Commit: `npm test`, `npm run build:pages`.
- Oberfläche: `node tools/look.mjs` (Kontrast, Schriftgrößen, Tippziele, eine Hauptaktion).
- Strecken oder Physik: `tools/check.mjs`. Nach Änderungen an der Physik passen die gelernten Fahrten nicht mehr: `tools/scout.mjs` für alle Strecken (in vier Teilen gleichzeitig), dann `tools/record.mjs`. Danach fährt der Blitz alle Strecken: `tools/ghosts.mjs ride <Teil> <Teile> 1.5 <Datei> blitz`, was `odd` als fehlend oder zu langsam nennt, noch einmal mit mehr Sekunden, dann `write` mit allen Dateien. Zuletzt die Ziele: `tools/fair.mjs ride <Teil> <Teile> 24 <Datei> flitzer,blitz`, dann `write`. Hat sich nur eine Strecke geändert, genügt `ride` mit ihrer `id`.
- Neues Fahrzeug, neue Strecke oder andere Physik: `tools/pairs.mjs ride`, dann `write` (drei Teile, je etwa zehn Minuten). Wie schwer die Gegner sind, zeigt `tools/pairs.mjs race`.
- Endlos: jede neue Art in `KINDS` mit `tools/endless.mjs`, danach `tools/flow.mjs`, `tools/gaps.mjs`, `tools/risk.mjs` und `tools/journey.mjs` (der vierte Wert sagt, wie viele Teile schon hinter einem liegen). „STUCK“ darf mit dem Flitzer nicht vorkommen.

## Wo steht was
- `README.md`: Steuerung, was es gibt, Werkzeuge, Quellen der Bilder und Musik
- `docs/GESTALTUNG.md`: Bedeutung aller Dinge, Farben und Wörter, Studien
- `docs/ENTSCHEIDUNGEN.md`: Entscheidungen, Verworfenes, frühere Fehler. **Vor einer Änderung den Abschnitt zum Bereich lesen.**
