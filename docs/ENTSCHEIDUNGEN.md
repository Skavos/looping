# Entscheidungen

Was entschieden wurde und warum, damit es nicht noch einmal ausprobiert wird. Regeln stehen in [AGENTS.md](../AGENTS.md), Aussehen und Studien in [GESTALTUNG.md](GESTALTUNG.md). Fast alles hier ist ausdrücklich vom Nutzer gewünscht und auf seinem Handy ausprobiert.

## Fahrgefühl

| Entscheidung | Grund |
|---|---|
| Mechanik wie Bike Race | Der Nutzer kennt und mag es. Hill Climb Racing fährt sich anders. |
| Drehung in der Luft überall gleich | Der Nutzer: In Bike Race sei das Drehen einheitlicher. Gemessen im freien Fall: Die erste Vierteldrehung dauerte 0,41 s, die späteren je 0,27 s, Bremsen kippte es um 8 Grad nach vorn, halbe Neigung drehte weniger als halb so schnell, und jedes Fahrzeug drehte anders (0,66 bis 1,46 s). Jetzt folgt die Drehung sofort und gleichmäßig. Eine volle Drehung (1,2 s) und das Aufhören (rund 23 Grad) sind geblieben, beides hatte der Nutzer schon zweimal nachgestellt. |
| Gleich nach dem Abheben folgt die Drehung etwas weicher (0,1 s) | Ohne das warf jede Bodenwelle das Fahrzeug hin und her: Holpern 10,3 statt 7,2 je 100 m. |
| Kleiner Hüpfer bei harter Landung auf einem Rad | Der Nutzer kennt es aus Bike Race, einen Beleg dafür habe ich nicht gefunden. Vorher federte gar nichts, auch nicht aus 8 m. Ohne Tempoverlust: Als er die Hälfte des Schwungs kostete, stürzte ein Testfahrer öfter (55 statt 52 %) und fuhr langsamer. Nicht an Wänden und Hängen, dort warf er nur zurück. So stürzt der Testfahrer nicht öfter als vorher (`tools/flow.mjs`, 800 Fahrten je Fassung), in Endlos sogar seltener (`tools/journey.mjs`, Flitzer, je rund 190 km: 78 statt 132 Stürze). |
| Kraft hängt nie am Gewicht auf dem Rad | Vorher zog es mit einem Rad anders als mit beiden, das fühlte sich zufällig an. |
| Motor bremst nie | Vorher hielt er bei Höchsttempo auch die Drehzahl und bremste in Rampen und Loopings, mal ja, mal nein. |
| Landen behält den Schwung | Vorher blieben nach einer Mulde von 12 m/s noch 2. |
| Federung nur bei zwei Fahrzeugen | Für eine Federung im Original gibt es keinen Beleg. |
| Geist fährt mit einem Rad unter der Linie schneller | wie der „Scissor Lock“ im Original |
| Volle Neigung bei 36, 50 oder 62 Grad | Zweimal ruhiger gemacht, 22 und 42 Grad waren zu empfindlich. |
| Neigung als Drehwinkel wie am Lenkrad | Vorher reagierte ein schräg gehaltenes Handy bis zu halb so stark. |

## Fahrzeuge und Ziele

| Entscheidung | Grund |
|---|---|
| Drei Stufen: 100, 300 und einmal 350 PS | Wunsch des Nutzers. Vorher hatte fast jedes Fahrzeug sein eigenes Tempo (20 verschiedene). Die Grenze liegt beim Blitz: Die frühen lagen mit 125 bis 160 PS näher bei 100, die späten mit 190 bis 300 näher bei 300. |
| Mondauto spürt 70 statt 54 % der Schwerkraft, Sprungfeder springt höher, Brocken hat einen längeren Radstand | Mit 300 PS flog das Mondauto 62 m weit, wo der Super 43 m schafft, und der Brocken stieg in schwacher Schwerkraft allein durch Gas auf. Mit 100 PS sprang die Sprungfeder kaum noch. |
| Bestzeiten der neun langsamer gewordenen Fahrzeuge beginnen neu | Viele wären kaum noch zu schlagen gewesen. Sterne bleiben. |
| Ziele wurden dabei nur für die neun schneller gewordenen Fahrzeuge strenger | Für alle anderen gilt das leichtere von altem und neuem Ziel. Die Fahrzeuge einer Stufe brauchen jetzt fast gleich lang (100 PS: 5 bis 14 % länger als der Flitzer, 300 PS: 5 bis 10 % länger als der Super). Nur die Rakete ist wie vorher schneller als der Super, weil sie auch in der Luft schiebt. |
| Fertige Designs statt Farbkasten | weniger Einstellungen, und jedes passt |
| Jedes Fahrzeug mit eigenen Zielen, Sternen, Bestzeiten und Gegnern | Mit dem Super war jeder Geist zu langsam und jeder Stern geschenkt, es gab keinen Grund mehr für ein anderes Fahrzeug. |
| Freischalten mit den besten Sternen, egal womit | Sonst wäre die Garage nach dem Umbau wieder zu gewesen. |
| Ziele einmal strenger gemacht | Der Nutzer schlug den Testfahrer immer. Verdiente Sterne blieben. |
| Einhorn auf Rädern mit Regenbogen im Flug, Schwung nach einem Salto | Wunsch des Nutzers, Räder und Spielzeug hat er bestätigt. Der Salto war bisher nur schön, hier lohnt er sich. Das Tier am Himmel in Endlos bleibt der seltene Fund. |
| Hexe auf dem Besen, sie fliegt dahin, wohin der Stiel zeigt | Wunsch des Nutzers. Gleiten (Libelle) und Schub (Rakete) gab es schon, Lenken in der Luft noch nicht. Vom selben Absprung landet sie nach 46 m mit dem Stiel nach unten und nach 89 m mit dem Stiel nach oben. |
| Beide zwischen Ninja (52 Sterne) und Super (64) | Gleich stark wie der Ninja, langsamer als der Super. |
| Flitzer als Maßstab | Mit ihm fängt man an, also muss alles mit ihm gehen. |
| Sechs feste Strecken entschärft (Steilwand, Hochhaus, Turmbau, Finale, Balkenwerk, Wellenritt) | Dort blieb man an einzelnen Wänden und Klötzen hängen, etwa Hochhaus 16 % der Zeit, jetzt 7 %, Finale 24 und jetzt 3 %. Nur diese Stellen sind anders. Bestzeit und Ziele beginnen neu, Sterne bleiben. Bei Bauklötze und Fischerboot half derselbe Versuch nicht, sie blieben, wie sie waren. Die übrigen flossen schon gut. |

## Endlos

| Entscheidung | Grund |
|---|---|
| Lücken nur alle 300 m, breite alle 1000 m | Mit mehr flog man zu oft raus. Löcher mit weniger als 30 m Abstand zählen als eine Lücke; so gezählt waren es vor dem Umbau 390 und 1750 m, es sind also etwas mehr geworden. Ein Versuch mit Lücken alle 260 m, weit draußen alle 220 m, war nicht schwerer als der jetzige Stand, nur voller. |
| Gerade Stücke werden zu Mulden und Schwüngen | Vorher war gut die Hälfte flach, und nach jedem Sprung lag ein langes Brett. |
| Genauso viel hoch wie runter, rund 65 m je Kilometer | Vorher ging es erst 7 hoch und 100 runter, dann 35 und 80. Der Nutzer: Es gehe irgendwie nur bergab. |
| Kein tiefster Punkt | Mit einem Boden bei null ging es dauernd nur bergauf, um wieder fallen zu können. |
| Früher schwer: volle Maße ab 1,5 km, am dichtesten ab 3,5 km | Der Nutzer wollte es spannender, vorher 2 und 6 km. |
| Wellen ab 4,4 m statt ab 2,4 m, Wände mit rundem Fuß und Platz zum Landen | Der Nutzer fragte, ob es zu ruckelig sei. Gemessen mit einem Testfahrer, der so spät reagiert wie ein Mensch (`tools/flow.mjs`, 56 Fahrten je Fassung): Kurze Wellen schüttelten nur, und an Mauern prallte man gegen die nächste Wand und stand. An Mauern lagen die meisten Stürze (24), jetzt kaum noch einer. Stillstand 4,0 auf 2,8 % der Zeit, Holpern 5,5 auf 4,6 je 100 m, Tempo 10,5 auf 11,2 m/s. |
| `HARD` nach Messung, weit draußen öfter | Von 19 als schwer geführten Formen warf gut die Hälfte einen Geübten nie ab, deshalb wurde es weit draußen kaum schwerer. Jetzt stehen dort nur Formen mit 8 bis 40 Stürzen je 100 Fahrten. Kilometer 1 bis 4 gleich schwer (0,36 Stürze je km), Kilometer 5 bis 8 von 0,43 auf 0,61. Noch mehr davon kostete Abwechslung: 52 statt 55 verschiedene Formen auf 6 km (vorher 62). |
| Kamera zieht schon beim Steigen auf | Mit dem Super war vorher 10 % der Zeit keine Linie im Bild, jetzt unter 1 %. |
| Schwerer Weg über dem leichten, mit Herz am Ende | Können soll sich lohnen. Unter 3 m Abstand stößt man unten mit dem Kopf an, ohne Auffahrt trifft der Helm die Kante. |
| Anlauf nie über einen Buckel | Wer in der Luft ist, wird nicht schneller. Mit Buckeln blieben Testfahrten stecken. |
| Bergauf höchstens 52 Grad | damit man auch aus dem Stand wieder herauskommt |
| Letzter Versuch und beste Fahrt als Gegner | Man sieht sofort, ob man besser wird. Stürze zählen nicht als Zeit, die Uhr springt mit zurück. |
| Ein Gemälde bleibt rund drei Minuten (2,3 km), vorher eine halbe (357 m) | Der Nutzer wollte viel seltener wechseln, auch wenn man das Ende dann vielleicht nie erreicht. Die Musikstücke dauern 79 bis 242 Sekunden und brachen vorher fast immer ab. |
| Leben kommen weiter etwa alle 350 m zurück, nicht erst am Rahmen | Sonst wäre Endlos nebenbei viel schwerer geworden. Schwierigkeit, Höhenmeter und Herzen hängen aus demselben Grund an den Teilen, nicht am Gemälde. |
| Der Riss am Ende eines Gemäldes statt als eigene Welt | So wechselt die Musik nur einmal. Zum ersten Mal kommt er weiter nach etwa 4,5 km. |
| Rekord „Meiste Welten“ beginnt neu | Mit langen Gemälden wäre der alte nicht mehr zu schlagen. Er liegt weiter im Spielstand (`top.many`). |
| Jedes Gemälde hat eigene Formen | Sonst sehen die Welten nur verschieden aus und fahren sich gleich. |
| Entdeckungen ohne Hinweis, was fehlt | Neugier statt Liste zum Abarbeiten. |

## Aussehen und Ton

| Entscheidung | Grund |
|---|---|
| „Museum“ mit echten Gemälden | Der alte Look wirkte künstlich und ohne Charakter. Davor gab es Plakate mit Papierkorn und ausgeschnittene Landschaften. |
| Dunst über den Gemälden, Kontur um alles Berührbare | Strecke und Fahrzeug gingen sonst im Bild unter. |
| Gegner aus hellem Papier mit dunklem Rand | Auf manchen Gemälden war er kaum zu sehen und mit dem eigenen Fahrzeug zu verwechseln. |
| Orchester, zu jedem Gemälde ein Stück | Der Nutzer mag es sehr. Die alten Songs bleiben unter „Modern“. |
| Motor rau, aber nicht laut | mehrmals nachgestellt |
| Gemälde „Regenbogen“ mit fünf kurzen, sehr schweren Strecken | Als Einziges aus der letzten Erweiterung behalten: Es bringt keinen neuen Knopf mit. Die Wand im „Doppelbogen“ ist so hoch, weil schnelle Fahrzeuge sonst darüberflogen und den inneren Bogen ausließen. |
| Aufgeräumt: Start mit vier Zielen, Streckenkarten nur mit Name und Sternen, „Mehr“ und „Rekorde“ | Der Nutzer fand das Spiel zu überladen. Entfallen ist auf den Karten nur, was beim Fahren oben steht (Ziel, Bestzeit), und der kleine Umriss der Strecke. Alles andere liegt eine Seite tiefer. |

## Verworfen, nicht wieder vorschlagen

| Idee | Warum nicht |
|---|---|
| Trampolin, Turbo, Sägen, Dornen | gab es, auf Wunsch wieder raus |
| Zombie als Fahrzeug | nicht gewünscht |
| Viele Loopings | man fährt nur mit Gas durch |
| Wahl von Lack, Felgen, Mustern | zu viele Einstellungen |
| Selbst erzeugte Musik im 8-Bit-Stil | klang für den Nutzer seltsam |
| NCS-Musik | braucht in Spielen eine Lizenz |
| Gefüllter Boden statt Linie | Geist-Fahrzeuge passen dann nicht |
| Selbst gemalte oder erzeugte Landschaften | wirkten künstlich |
| Meerjungfrau, Teppich, Phönix, Drache, Autos mit Gesicht | gebaut und wieder herausgenommen: 22 Fahrzeuge reichen |
| Großer Preis (fünf Strecken gegen drei Gegner), Platz auf jeder Strecke | gebaut und herausgenommen: Das Spiel wurde zu voll |
| Irrgarten mit Schlüsseln und Toren, Tricks als Lehrgang | angefangen und auf Wunsch gestoppt, aus demselben Grund |
| Strecke des Tages | gefragt und abgelehnt |

## Fehler, die nicht wiederkommen dürfen

- Ein doppelter Tipp auf „Endlos“ brachte den Start durcheinander.
- Fenster öffneten sich unten statt oben.
- Ruckeln beim Tor und beim Auftauchen neuer Dinge: Alles wird vorab gemalt.
- Listen ließen sich hochkant nicht wischen.
- Mehrere neue Fahrzeuge auf einmal wurden nicht alle genannt.
- Ein Knopf reagierte nicht, solange der andere Daumen auf Gas lag.

## Nicht geprüft

Die Fahrten rechnet ein Testfahrer am Computer. Fahrgefühl, Tempo und Ton beurteilt nur der Nutzer auf seinem Handy.
