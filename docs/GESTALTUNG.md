# Gestaltung: „Nachts im Museum“

Ein Museum bei Nacht. Die Wand ist dunkel, Licht fällt nur auf das, was hängt. Die Gemälde sind erst untermalt, und wo man fährt, kommt die Farbe dazu. Jedes Ding hat genau eine Bedeutung. Neues zuerst hier einordnen. `node tools/look.mjs` misst die Seiten im Browser.

**Warum so:** Die Gemälde sind echt und frei nutzbar, die Fahrzeuge folgen echtem Blechspielzeug, die Musik ist „Bilder einer Ausstellung“. Das gibt Charakter und passt zum Spiel: Das Tor zur nächsten Welt ist ein Bilderrahmen, und was man geschafft hat, sieht man am Gemälde selbst statt an einer Liste.

**Was „wie Apple“ hier heißt:** nicht nachbauen, sondern weglassen. Eine Farbe für den nächsten Schritt, eine Schrift in zwei Stärken, der Inhalt ist größer als die Bedienung, jede Berührung antwortet sofort, jeder Übergang zeigt, wohin es geht: Beim Start fährt man in das Bild hinein, am Ende tritt man einen Schritt zurück, und es hängt an der Wand.

## Jedes Aussehen hat eine Bedeutung

| Ding | Aussehen | Bedeutung |
|---|---|---|
| Messing, gefüllt | rund, dunkle Schrift | die eine Hauptaktion der Seite |
| Glas | dunkelgrün, heller als die Wand | kann man drücken |
| Creme, gefüllt | dunkle Schrift | gewählt: Einstellung, Größe im Editor, „Rennen“ |
| Zeile mit feiner Linie | Wort links, Angabe rechts | führt zu einer Seite, nur auf dem Start |
| Feiner Strich aus Messing | unter dem Fahrzeug, Ring um das Design | in der Garage gewählt |
| Halb durchsichtig | blasse Schrift, in der Garage als Schatten mit Sternenzahl | noch gesperrt |
| Schrift ohne Fläche | creme oder grau | sagt nur etwas |
| Dunkles Glas beim Fahren | oben Mitte, unten links | Zeit, Hinweis, Bildunterschrift. Man sieht das Bild hindurch |
| Goldrahmen mit Lampe | Holz und Blattgold | ein Gemälde: Welt, Ziel, Tor, Ergebnis |
| Dunkles Gemälde | nur untermalt, in einem Ton | hier war man noch nicht |
| Farbe mit Pinselkante | das echte Gemälde | so weit ist man gekommen, beim Fahren und in der Galerie |
| Leere Leinwand mit einer Linie | | die eigenen Strecken |
| Messingschild „Sieg“ am Rahmen | klein | in diesem Gemälde hat man das Finale eines Rennens gewonnen |
| Goldene Stufen im Bild | drei Stufen, darauf die ersten drei | Ende eines Rennens |
| Goldene Sterne | gefaltetes Messing, halb hell, halb dunkel | die Meisterzeit ist geschafft, sonst sind Sterne glatt |
| Note | vor dem Namen eines Stücks | hier geht es um die Musik |
| Messingschiene | hellste Linie im Bild | hier fährt man |
| Kurze Schiene, einzeln | leuchtet beim Treffen auf und gibt kurz nach | ein Ton, nur „Zur Musik“ |
| Schiene in Regenbogenfarben | sechs Streifen | hier fährt man, und es ist besonders schwer: nur im Gemälde „Regenbogen“ |
| Schiene, die spitz zuläuft | gewöhnliche Strecke, nur spitz | der Fahrer darf nicht darauf fallen |
| Schiene als Kreis | gewöhnliche Strecke, nur rund | man rollt darauf und daran vorbei |
| Goldener Bogen oben und unten | offener Kreis in der Luft | hier hindurch springen, der untere Bogen trägt auch |
| Dünne Linie über dem ganzen Bild | die Strecke von weit weg | Überblick vor dem Start |
| Helles Fahrzeug ohne Lack | dunkler Rand | ein Gegner |
| Reifen unten platt | für einen Augenblick | hart gelandet |
| Regenbogen | Papierband in sechs Farben | Das Einhorn fliegt. Länger heißt schneller, breiter heißt: Salto geschafft, das gibt beim Landen Schwung |
| Kleine runde Rauchwolke | Blech in Creme und Gelb | Die Kanone hat hier geschossen, für diesen Sprung ist der Schuss weg |

| Farbe | Bedeutung |
|---|---|
| Messing | der nächste Schritt, Sterne, Rekorde, die Strecke |
| Creme | Schrift, und gefüllt: gewählt |
| Grau | Angaben, die man nur bei Bedarf liest |
| Lackfarben | bewegt sich: Fahrzeuge, Klötze, Bälle, Fundstücke |
| Rot | nur die Herzen in Endlos |

## CRAP
- **Kontrast:** Größen mit fester Aufgabe: 15 für Einzelheiten, 17 für alles, 20 für Namen, 26 für Überschriften. Größer nur der Name des Spiels, der Name des Fahrzeugs und die Zeit am Ende. Zwei Stärken: 600 für Namen und Knöpfe, 400 für den Rest. Text mindestens 7:1, Gesperrtes mindestens 3:1. Strecke und Fahrzeug müssen auch in Graustufen vor jedem Gemälde gut zu sehen sein, vor dem gemalten wie vor dem dunklen.
- **Wiederholung:** die Tabellen oben. Zurück ist immer der Pfeil oben links, Einstellungen immer die beiden Regler.
- **Ausrichtung:** eine linke Kante je Seite, Zahlen rechts. Ziffern stehen in gleich breiten Spalten, damit eine laufende Zeit nicht zittert.
- **Nähe:** Der Name hängt am Bild, der Wert an der Zeile. Zwischen Gruppen mindestens doppelt so viel Abstand wie darin.

## Bewegung
| Wann | Was | Dauer |
|---|---|---|
| Berührung | der Knopf gibt nach, schon beim Aufsetzen des Fingers (`press.js`) | sofort |
| Seite öffnen | erscheint, nichts fliegt herein | 0,35 s |
| Losfahren | man geht in den Rahmen hinein, danach kommen die Anzeigen | 0,6 s |
| Ankommen | man tritt zurück, das Bild hängt an der Wand | 0,75 s |
| Fahrzeug wechseln | das neue rollt herein und federt nicht nach | etwa 0,5 s |

Wer im Handy „Bewegung reduzieren“ eingestellt hat, sieht die Seiten gleich an ihrem Platz.

## SEEV
Der Blick geht dorthin, wo etwas auffällt, wo der Weg kurz ist, wo man etwas erwartet und wo es sich lohnt.

| Beim Fahren | Wert | Wie oft Neues | Darum |
|---|---|---|---|
| Strecke voraus | hoch | immer | hellste durchgehende Linie im Bild, vor dem noch dunklen Gemälde, die Kamera schaut voraus |
| Eigenes Fahrzeug, Lage | hoch | immer | Lackfarben, feiner dunkler Rand, links der Mitte, damit rechts Platz zum Schauen ist |
| Spitzen, Kreise | hoch | selten | so hell und so umrandet wie jede Strecke, die Form allein sagt es |
| Zeit, Meter, Leben | mittel | oft | eine dunkle Tafel oben in der Mitte, groß genug für einen Seitenblick |
| Pause, Neustart | gering | nie | klein, in der Ecke, trotzdem 48 hoch |
| Bildunterschrift | gering | selten | eine schmale Zeile ganz unten links, über der niemand fährt |
| Gemälde | keiner | nie | voraus dunkel untermalt, die Farbe liegt hinter einem, steht fast still |

Beim Fahren bewegt sich nichts, was nichts bedeutet.

## Was wo liegt
Der Platz ändert sich nie von selbst. Wie oft etwas gebraucht wird, ist geschätzt.

| Was | Je 100 Fahrten etwa | Wo |
|---|---|---|
| Gas, Bremse | ständig | ganze rechte und linke Hälfte |
| Neustart, Weiter, Nochmal | 100 | Neustart oben links, Weiter rechts beim Daumen |
| Fahren | 20 | rechts unten, die einzige gefüllte Fläche, mit dem Namen der nächsten Strecke |
| Endlos, Strecken, Garage | 15 | drei Zeilen direkt darüber |
| Pause | 5 | oben links |
| Fortschritt, Einstellungen | 1 | oben rechts, klein |
| Zur Musik | 2 | Strecken, letzte Karte jedes Gemäldes |
| Rennen | 5 | Strecken, oben links neben dem Pfeil, immer zu sehen |
| Editor | 1 | Strecken, letztes Bild „Eigene“ |
| Rekorde | selten | in Fortschritt |
| Gegner, Motor, Bilder und Musik, Spielstand | selten | Einstellungen, „Mehr“ |

## Pause und zurück
- Pause, Escape und die Zurück-Geste öffnen beim Fahren immer dasselbe Fenster. Oben steht „Weiter“, danach zählt es drei, zwei, eins.
- Der Pfeil oben links, Escape und die Zurück-Geste gehen immer genau einen Schritt zurück, dorthin, wo man herkam. Aus den Einstellungen in der Pause also wieder in die Pause. Einzige Ausnahme: Aus dem Editor geht es zu den eigenen Strecken, denn dort liegt, was man gerade gebaut hat.

## Fahrzeuge
Jedes hat ein echtes Vorbild, meist Blechspielzeug oder ein Motorrad seiner Zeit, und einen eigenen Umriss. Man erkennt es auch als Schatten. Vier Designs je Fahrzeug, jedes ein stimmiges Ganzes aus Lack, Fahrer und Zeichen. Zeichnung in `src/toys.js`, Farben in `src/tin.js`.

Vorbilder der beiden neuesten: das [Pferd auf Rädern](https://extrart.de/index.php/archiv/43-spielzeug-archiv/1659-pferd-auf-raedern-fell-und-glasaugen-m-e-19-jh) aus den Kinderzimmern des 19. Jahrhunderts, hier mit Horn und einem Kind mit Papierhut, und die [Hexe auf dem rollenden Besen](http://www.ubbcentral.com/store/item/vintage-halloween-hard-plastic-witch-on-motorcycle,-tico-toysrosbro-early-1950s_111784000728.html), nach Angaben von Händlern ein Halloween-Spielzeug der fünfziger Jahre, hier auf Kürbissen und mit Katze.

## Eine Sache, ein Wort

| Wort | Meint | Nicht |
|---|---|---|
| Strecke | einmal von Start bis Ziel | Level, Map |
| Welt | ein Gemälde mit seinen Strecken | |
| Zur Musik | Fahrt, die dem Stück folgt | Musiklevel, Konzert |
| Selbst fahren | dasselbe Stück, aber man fährt selbst | Spielmodus |
| Ziel | Zeit für drei Sterne | Rekord |
| Meisterzeit, beim Fahren kurz „Meister“ | Zeit des Testfahrers, sichtbar erst mit drei Sternen | Goldzeit, Entwicklerzeit |
| Beste | eigene Bestzeit | |
| Gegner | der Schatten auf der Strecke | Geist (das ist ein Fahrzeug) |
| Direktorin, Maler, Wärter | die drei Gegner im Rennen und in Endlos, aus dem Museum | |
| Plakette | das Schild am Gemälde nach einem Sieg im Rennen | Pokal, Medaille |
| abgehängt | der Gegner in Endlos ist 90 m zurück und fährt nicht weiter mit | |
| Rennen | fünf Strecken hintereinander gegen drei Gegner | Turnier, Großer Preis |
| Neues Rennen, Gleiches Rennen | wie „Neue Strecke“ und „Gleiche Strecke“ in Endlos | |
| Versuch | eine von drei Fahrten auf einer Strecke im Rennen | Leben (die gibt es in Endlos) |
| Finale, Siegerehrung | die fünfte Strecke, danach das Podest | |
| Fahrzeug | alles aus der Garage | Bike |
| Spielstand | alles Gespeicherte | Sicherung |

## Worauf es sich stützt
- **Blick:** [SEEV, Wickens 2009](https://corescholar.libraries.wright.edu/isap_2009/47): Auffälligkeit, Aufwand, Erwartung und Wert lenken den Blick.
- **Hintergrund:** Ein unruhiger Hintergrund erschwert das Finden, deshalb ist das Gemälde dort dunkel und ruhig, wohin man schaut. [Wie man Verwirrung im Bild vermeidet](https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game), [Lesbarkeit in Sable](https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability).
- **Aufgeräumt:** Seltenes auf eine zweite Seite zu legen, macht die erste leichter zu lernen und schneller, wenn vorn wirklich das Häufige steht ([Nielsen Norman Group](https://www.nngroup.com/articles/progressive-disclosure/)). Alto’s Adventure beginnt mit einem Tipp irgendwo auf den Bildschirm ([Besprechung](http://modelviewcouture.com/post/altos-adventure/)), an [Trials Rising](https://opencritic.com/game/7093/trials-rising/reviews) wurden die Strecken gelobt und Menüs und Währungen bemängelt. Alle drei nur als Auszug aus der Suche gelesen, Meinungen und Erfahrung, keine Versuche.
- **Wieder spielen wollen:** Selbst wählen und spürbar besser werden sagt voraus, ob man weiterspielen möchte ([Ryan, Rigby, Przybylski 2006](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf), vier Befragungen). Deshalb Sterne und Bestweiten statt täglicher Belohnungen.
- **Effekte:** [Kao 2020](https://www.x-mol.com/paper/1307980428882448384): Zu viele und zu wenige Effekte machen ein Spiel schlechter, mittlere am besten. Deshalb Konfetti und Blitz nur im Ziel, sonst Ruhe.
- **Tippziele:** [Parhi u. a. 2006](https://www.microsoft.com/en-us/research/?p=155150): Mit dem Daumen etwa 9 bis 10 mm. Hier mindestens 44 Punkte, das Häufige größer.
- **Fester Platz:** [Findlater & McGrenere 2004](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf): Menüs, die sich nicht von selbst umordnen, sind schneller.
- **Erklären:** [Andersen u. a. 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/): In einfachen Spielen helfen Anleitungen kaum. Deshalb nur ein kurzer Satz bei der ersten Fahrt.
- **Fahrzeuge erkennen:** [Umriss vor Einzelheit](https://unity.com/blog/design-recognizable-video-game-characters).
- **Musik:** Die Studien sind uneins ([Endloslauf, 32 Personen](https://www-live.dfki.de/fileadmin/user_upload/import/13472_Faster__harder__Investigating_the_Impact_of_Background_Music_Speed_on_Gameplay_Performance_and_Experience.pdf): keine Wirkung auf die Leistung). Deshalb lässt sie sich wechseln und abschalten.

Die Tabellen zu SEEV sind eine Überlegung, kein Versuch mit Augen.
