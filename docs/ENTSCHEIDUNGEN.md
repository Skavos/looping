# Entscheidungen

Was entschieden wurde und warum, damit es nicht noch einmal ausprobiert wird. Regeln stehen in [AGENTS.md](../AGENTS.md), Aussehen und Studien in [GESTALTUNG.md](GESTALTUNG.md). Fast alles hier ist ausdrücklich vom Nutzer gewünscht und auf seinem Handy ausprobiert.

## Fahrgefühl

| Entscheidung | Grund |
|---|---|
| Mechanik wie Bike Race | Der Nutzer kennt und mag es. Hill Climb Racing fährt sich anders. Übernommen ist nur, wie es sich fährt, und allgemeine Ideen für den Aufbau. Strecken, Namen, Bilder und Musik sind eigene. |
| Alles läuft wieder im alten Tempo (`PACE` 1) | 1,3-mal so schnell war aus Aufnahmen von Bike Race gemessen und kurz drin. Der Nutzer danach: Man falle zu schnell, auch das Flitzer-Tempo sei zu hoch, es lasse sich schlechter beherrschen. Sprünge sind in beiden Fällen gleich weit. |
| Beim Wechsel des Tempos werden Bestzeiten umgerechnet | Sonst wären sie mit jeder Fahrt gefallen oder nie mehr zu schlagen (`today` in `store.js`). |
| Drehung in der Luft überall gleich, seit Dezember 2026 etwas ruhiger, am Boden kräftiger | Der Nutzer: In Bike Race sei das Drehen einheitlicher. Gemessen im freien Fall: Die erste Vierteldrehung dauerte 0,41 s, die späteren je 0,27 s, Bremsen kippte es um 8 Grad nach vorn, halbe Neigung drehte weniger als halb so schnell, und jedes Fahrzeug drehte anders (0,66 bis 1,46 s). Jetzt folgt die Drehung sofort und gleichmäßig. Eine volle Drehung (1,2 s) und das Aufhören (rund 23 Grad) sind geblieben, beides hatte der Nutzer schon zweimal nachgestellt. |
| Die Drehung beginnt weich (0,11 s) und hört schnell auf (0,07 s) | Der Nutzer: in der Luft etwas zu stark, am Boden etwas zu schwach. In den Aufnahmen dreht ein normales Fahrzeug 330 bis 390 Grad je Sekunde und braucht etwa 0,12 s dafür, am Boden sind es 65 bis 110. Gleich nach dem Abheben folgt sie noch weicher: Ohne das warf jede Bodenwelle das Fahrzeug hin und her. |
| Hüpfer nur, wenn man schnell auf einem Rad aufkommt | Der erste war dem Nutzer zu schwach, der zweite zu stark und kam auch nach einem tiefen, langsamen Fall. Jetzt zählt das Tempo entlang der Linie, wie er es beschrieben hat. Ohne Tempoverlust: Als der Hüpfer die Hälfte des Schwungs kostete, stürzte ein Testfahrer öfter (55 statt 52 %). Nicht an Wänden und steilen Hängen, dort prallte man in die nächste Wand. |
| Kraft hängt nie am Gewicht auf dem Rad | Vorher zog es mit einem Rad anders als mit beiden, das fühlte sich zufällig an. |
| Motor bremst nie | Vorher hielt er bei Höchsttempo auch die Drehzahl und bremste in Rampen und Loopings, mal ja, mal nein. |
| Landen behält den Schwung | Vorher blieben nach einer Mulde von 12 m/s noch 2. |
| Reifen drücken sich bei harter Landung kurz platt, nur im Bild | Der Nutzer hat es in Bike Race gesehen, und die Aufnahmen zeigen es: Der Radstand wird für einen Augenblick 16 % kürzer. Echte Federung haben weiter nur Retro und Sprungfeder, sonst führe sich alles weicher. |
| Geist fährt mit einem Rad unter der Linie schneller und kann sich um das hängende Rad schwingen | Der Nutzer vermisste diese Tricks nach dem schnelleren Tempo. |
| Bei allen außer den Geist-Fahrzeugen dürfen nur die Reifen die Strecke berühren | Der Nutzer: Alle Fahrzeuge konnten mit der Linie zwischen den Rädern fahren, das soll nur der Geist, die anderen sollen bei der leisesten Berührung kaputtgehen. Vorher zählte nur der Kopf, und wer langsam hing. Von den 125 gelernten Fahrten kamen 122 ohne Änderung an, die übrigen drei sind neu gelernt. Ein geübter Testfahrer stürzt auf den festen Strecken kaum öfter (47 statt 46 %). Der Buggy behält seinen Käfig, das ist seine Fähigkeit, aber die Linie zwischen den Rädern ist auch bei ihm ein Sturz. |
| Federung mit Anschlag | Mit der neuen Regel stürzten Retro ab 6 m und Sprungfeder ab 16 m Fallhöhe auch bei sauberer Landung, weil der Rahmen durchschlug. Jetzt landen alle Fahrzeuge auch aus 30 m heil auf beiden Rädern. |
| Bremse auf beide Räder, auch in der Luft, Antrieb nur hinten | Wunsch des Nutzers: „im Zweifel realistisch“. |
| Volle Neigung bei 36, 50 oder 62 Grad | Zweimal ruhiger gemacht, 22 und 42 Grad waren zu empfindlich. |
| Neigung als Drehwinkel wie am Lenkrad | Vorher reagierte ein schräg gehaltenes Handy bis zu halb so stark. |

## Fahrzeuge und Ziele

| Entscheidung | Grund |
|---|---|
| Von 23 auf 14 Fahrzeuge (Januar 2027): Holzbock, Retro, Roller, Akrobat, Krebs, Chopper, Mondauto, Brocken und Ninja sind weg | Der Nutzer fand die Garage zu voll und die Fahrzeuge zu ähnlich. Gemessen: Bei gleichen Eingaben lagen Holzbock, Akrobat und Chopper nach anderthalb Sekunden höchstens 10 cm neben dem Flitzer, Retro 15, Roller 30, Mondauto und Krebs 50, Brocken 60. Den Ninja gab es als Super noch einmal, den Akrobaten als BMX. Bei 13 der 23 lag die Zeit höchstens 3 % neben der des Flitzers. Wer sie hatte, verliert nichts: Zeiten, Sterne und Fahrten zählen weiter (`PAST`). |
| Freischalten bis 320 von 390 Sternen neu verteilt | Mit 14 statt 23 Belohnungen liegen sie weiter auseinander. Keine kostet mehr als vorher, darum geht nichts wieder zu. |
| Drei Stufen: 100, 300 und einmal 350 PS | Wunsch des Nutzers. Vorher hatte fast jedes Fahrzeug sein eigenes Tempo (20 verschiedene), danach hatten elf mehr als 100 PS. Stark sind nur Blitz, Rakete und Super, die übrigen unterscheiden sich durch ihre Fähigkeit. |
| Sprungfeder behält beim Hochspringen den Schwung der Landung | Sie verlor ihn als Einzige und war 12 % langsamer als der Flitzer, jetzt sind es 9 %. Wer ständig springt, bleibt langsamer, darum gibt es sie schon mit 4 Sternen. Erst ab hartem Aufprall zu springen half nicht und nahm ihr das Nachfedern. |
| Bestzeiten langsamer gewordener Fahrzeuge beginnen neu | Sie wären kaum noch zu schlagen gewesen. Sterne bleiben. |
| Ziele: 60 Strecken, deren Form gleich geblieben ist, haben kein strengeres Ziel als vor dem Umbau | nachgerechnet beim Neulernen. Umgebaute Strecken haben neue Ziele. |
| Fertige Designs statt Farbkasten | weniger Einstellungen, und jedes passt |
| Über dem Ziel zählt als angekommen | Der Nutzer flog manchmal darüber hinweg und kam nicht an. Bei sieben Strecken (Kehren, die über dem Ziel vorbeiführen) wäre das eine Abkürzung, dort zählt weiter nur das Gemälde. |
| Zwei Zeiten je Strecke, eine für 100 PS und eine für 300 | Der Nutzer: lieber jeweils mit einem Fahrzeug an einer Zeit arbeiten. Vorher hatte jedes der 22 Fahrzeuge eigene Ziele, Sterne und Gegner, das war zu viel auf einmal. Der Super fährt also gegen dasselbe Ziel wie der Blitz. Gespeichert wird weiter je Fahrzeug, zurück ginge es also jederzeit. |
| Freischalten mit den besten Sternen, egal womit | Sonst wäre die Garage nach dem Umbau wieder zu gewesen. |
| Einmal alles auf Anfang | Ausdrücklicher Wunsch, „wirklich alles“. Der alte Stand liegt als `looping-vorher` im Speicher des Browsers, falls er doch fehlt. Ist dafür kein Platz, wird nichts gelöscht. |
| Ziele einmal strenger gemacht | Der Nutzer schlug den Testfahrer immer. Verdiente Sterne blieben. |
| Einhorn auf Rädern mit Regenbogen im Flug, Schwung nach einem Salto | Wunsch des Nutzers, Räder und Spielzeug hat er bestätigt. Der Salto war bisher nur schön, hier lohnt er sich. Das Tier am Himmel in Endlos bleibt der seltene Fund. |
| Hexe auf dem Besen, sie fliegt dahin, wohin der Stiel zeigt | Wunsch des Nutzers. Gleiten (Libelle) und Schub (Rakete) gab es schon, Lenken in der Luft noch nicht. Vom selben Absprung landet sie nach 46 m mit dem Stiel nach unten und nach 89 m mit dem Stiel nach oben. |
| Ziele nach einem Fahrer mit menschlicher Hand (Ende Dezember 2026) | Der Nutzer fand manche Zeiten kaum zu schaffen, andere sehr leicht. Nachgemessen stimmte beides: Ein Fahrer mit 125 ms Verzug und unruhiger Hand, der jede Strecke übt, schaffte das alte Ziel in 40 Versuchen auf 41 von 125 Strecken nie, auf 18 mehr als dreißigmal. Mit den neuen Zielen schafft er es auf 92 Strecken sechs- bis zwölfmal. 50 wurden strenger, 53 leichter, im Mittel blieb es gleich. Grenze: Er ist ein Modell, kein Mensch. Auf 7 Strecken kommt er gar nicht an, dort ist das Ziel bewusst locker (mindestens 35 % über dem Testfahrer). |
| Meisterzeit mit goldenen Sternen | Der Nutzer will, dass es auf Dauer nicht langweilig wird. Ein Ziel mehr für jede Strecke, ohne neue Knöpfe und ohne Druck: Man sieht es erst mit drei Sternen, und nichts hängt daran. Der Mess-Fahrer schafft sie auf 52 von 125 Strecken wenigstens einmal in 40 Versuchen. |
| Abkürzungen in Murmelbahn und Doppelbogen bleiben | Der Mess-Fahrer fand sie: mit Schwung über die Kehren hinweg. Drei Sterne gibt es weiter für die ganze Strecke, nur die Meisterzeit verlangt den kurzen Weg. |
| Die starken Fahrzeuge erst mit 200 bis 320 Sternen, die übrigen langsamer verteilt | Wunsch des Nutzers („die vielleicht ganz am Schluss“). Vorher gab es den Blitz schon mit 25 Sternen, danach waren die anderen kaum noch interessant. Offene Fahrzeuge mit 100 PS bleiben offen. |
| Was besser ist, kommt später, statt schwächer zu werden | Wunsch des Nutzers. Der Mess-Fahrer ist mit jedem Fahrzeug 16 Strecken gefahren, je 40 Versuche. Die mit 100 PS liegen fast alle höchstens 4 % vom Flitzer entfernt. Die Rakete ist 22 % schneller als der Blitz und schneller als der Super (9 %), darum steht sie jetzt am Ende. An Kraft und Höchsttempo hat sich nichts geändert. Grenze: 2 bis 3 % sind bei 16 Strecken noch Zufall. |
| Kanone als eigene Belohnung zwischen Super und Rakete | Der Nutzer wollte am Ende noch ein Fahrzeug mit neuer Fähigkeit. Sie ist etwa 12 % schneller als der Flitzer, bei gleicher Kraft. Der Schuss ist auf das 1,35-fache Höchsttempo begrenzt, sonst würde sie von Sprung zu Sprung immer schneller. |
| Flitzer als Maßstab | Mit ihm fängt man an, also muss alles mit ihm gehen. |
| Sechs feste Strecken entschärft (Steilwand, Hochhaus, Turmbau, Finale, Balkenwerk, Wellenritt) | Dort blieb man an einzelnen Wänden und Klötzen hängen, etwa Hochhaus 16 % der Zeit, jetzt 7 %, Finale 24 und jetzt 3 %. Nur diese Stellen sind anders. Bestzeit und Ziele beginnen neu, Sterne bleiben. Bei Bauklötze und Fischerboot half derselbe Versuch nicht, sie blieben, wie sie waren. Die übrigen flossen schon gut. |

## Strecken

| Entscheidung | Grund |
|---|---|
| Die Gemälde hängen nach gemessener Schwierigkeit (`HANGING`, Januar 2027) | Bisher hingen sie in der Reihenfolge, in der sie dazukamen. Ein lernender Testfahrer stürzte im achten Gemälde (Mondnacht) auf 82 von 100 Fahrten, im dreizehnten (Toteninsel) auf 11. Jetzt geht es von leicht nach schwer, und dazwischen kommt regelmäßig eins, in dem Lehnen nötig ist. Die Nummern der Welten sind gleich geblieben, daran hängen Spielstände und Codes. |
| Fünf Strecken, auf denen Gas allein nicht reicht: „Komposition“ nach Kandinskys „Komposition 8“ (`lean.js`) | Der Nutzer fand das Spiel etwas langweilig. Gemessen mit dem Flitzer: In 13 von 25 Gemälden kam man auf mindestens vier der fünf Strecken allein mit Gas ins Ziel, in vier davon auf allen. Dort entscheidet das Können nur über die Zeit. Die neuen fragen je eine Sache: Nase heben, Nase senken, rechtzeitig loslassen, zuletzt alles nacheinander. Mit dem Flitzer kommt niemand nur mit Gas an (Test). Den letzten Entwurf schaffte der Testfahrer mit menschlicher Hand in 2 von 40 Versuchen, darum wurde er entschärft (9 von 40). |
| 36 ältere Strecken neu gebaut (`ways.js`) | Der Nutzer wollte auch die alten gründlich angepasst. Es waren die, auf denen ein geübter Testfahrer am häufigsten stürzte oder die am meisten holperten. Auf 31 davon gemessen: 42 % Stürze vorher, 29 % nachher, Stöße 4,3 und 3,0 je 100 m, etwas schneller. Jede hat jetzt eine Idee statt vieler kleiner Hindernisse. |
| Zwei Welten mit kurzen Strecken (`short.js`) | Wunsch des Nutzers, „kurz und gemischt“. Ein Fehler kostet wenig, man probiert es gleich nochmal. Eine gute Fahrt dauert 8 bis 14 Sekunden. Die ersten Entwürfe waren nach 5 bis 7 vorbei, das war zu kurz für eine Idee und ihre Steigerung. |
| Überblick über die ganze Strecke vor dem Start | Man sieht, was kommt, und stürzt nicht blind. Kein neuer Knopf, und wer Gas gibt, ist sofort unterwegs. |
| Finale und die schweren unter den gezeichneten Strecken bleiben, wie sie sind | Sie sollen schwer sein. |
| Kreise und Spitzen sehen aus wie normale Strecke | Der Nutzer: in einem einheitlichen Stil, die Spitze soll den Fahrer einfach aufspießen. Vorher waren Kreise bunt und Spitzen rote Zacken. Spitzen sind seltener. |

## Rennen

| Entscheidung | Grund |
|---|---|
| Rennen über fünf Strecken, jedes Mal neu gewürfelt | Wunsch des Nutzers: viel Abwechslung, jedes Mal etwas anderes, gegen eine Zeit oder einen Geist, mit Punkten. Der frühere „Große Preis“ hatte feste Strecken je Gemälde und das eigene Fahrzeug, darum war er bald bekannt. |
| Karte links unter „Strecken“, kein Knopf auf dem Start | Das Spiel soll nicht wieder zu voll werden. Die Karte bleibt beim Rollen stehen, sonst sähe man sie bei den hinteren Gemälden nicht. |
| Drei Versuche je Strecke, die beste Zeit zählt | Wunsch des Nutzers. Vorher setzte ein Sturz zurück und die Uhr lief weiter: Mit einem Sturz war man fast immer Letzter, und das nervte. Mit einer sicheren Zeit kann man jetzt etwas wagen. |
| Zwei Fahrzeuge zur Wahl, mit gleich viel PS, jedes einmal je Rennen | Wunsch des Nutzers, vorher war es vorgegeben. 100 gegen 300 PS wäre keine echte Taktik: Die Gegner fahren dasselbe Fahrzeug, und die Ziele richten sich nach der Klasse. Mit weniger als zehn Fahrzeugen in der Garage kommt eins zweimal vor und ist dann vielleicht schon gefahren. |
| Finale mit doppelten Punkten, bei Gleichstand zählt das Finale | Vom Nutzer gewählt. Gemessen über je 40 Rennen: In 27 bis 35 davon war vor dem Finale noch alles offen (höchstens 8 Punkte Abstand). |
| Gegner mit Charakter | Vom Nutzer gewählt. Ein guter Testfahrer gewinnt 11 von 40 Rennen, ein geübter 12, ein Anfänger 9, die Direktorin 11 bis 13, der Maler 10 bis 12, der Wärter 5 bis 8. Die Testfahrer kennen die Strecken nicht, das ist nur ein grober Anhalt. Zuerst gewann der Wärter nie, er war zu langsam. |
| Punkte für Plätze statt einer Gesamtzeit | Ein verpatzter Lauf kostet vier Punkte, im Finale acht, nicht das ganze Rennen. |
| Nur Paare aus Fahrzeug und Strecke, bei denen der Testfahrer mindestens vier von zwölf Malen ankommt | Mit manchem Fahrzeug ist eine Strecke kaum zu schaffen. Ganz schwere Strecken kommen deshalb im Rennen selten oder nie vor. |
| Nicht gewählt: Ausscheiden, nachlegende Gegner, besondere Bedingungen, eigene Rennstrecken, andere Aufgaben | Dem Nutzer im Dezember 2026 angeboten. |
| Plaketten am Gemälde des Finales | Vom Nutzer gewählt: etwas, das über ein einzelnes Rennen hinaus bleibt, ohne neuen Knopf und ohne dass etwas verfällt. Das Finale sucht zuerst Gemälde ohne Plakette. Nachgezählt: Mit 15 oder 23 Fahrzeugen kommen 25 Siege auf 25 verschiedene Gemälde. Mit wenigen Fahrzeugen wiederholt sich auch mal eines. |
| Gegner nicht stärker und nicht schwächer | Der Nutzer: „Genau richtig“. Angeboten und nicht gewählt: Heimspiele der Gegner, eine Bilanz gegen die drei. |

## Endlos

| Entscheidung | Grund |
|---|---|
| Lücken nur alle 300 m, schmal, mit Vollgas zu schaffen | Der Nutzer: Mit Vollgas in eine Lücke zu fallen, die man nicht sieht, sei frustrierend. Mit `tools/gaps.mjs` gemessen: Der Flitzer fällt mit Dauervollgas auf ganzen Fahrten nur alle 4 bis 13 km in ein Loch, der Blitz auf 8 km gar nicht. |
| Gerade Stücke werden zu Mulden und Schwüngen | Vorher war gut die Hälfte flach, und nach jedem Sprung lag ein langes Brett. |
| Genauso viel hoch wie runter, rund 60 m je Kilometer, dazwischen Touren bis 95 m hinauf oder hinunter | Vorher ging es erst 7 hoch und 100 runter, dann 35 und 80. Der Nutzer wollte es auch einmal sehr weit hinauf und sehr weit hinunter, im Mittel über zwei Kilometer aber gleich. |
| Kein tiefster Punkt | Mit einem Boden bei null ging es dauernd nur bergauf, um wieder fallen zu können. |
| Früher schwer: volle Maße ab 1,5 km, am dichtesten ab 3,5 km | Der Nutzer wollte es spannender, vorher 2 und 6 km. |
| Wellen ab 4,4 m statt ab 2,4 m, Wände mit rundem Fuß und Platz zum Landen | Der Nutzer fragte, ob es zu ruckelig sei. Gemessen mit einem Testfahrer, der so spät reagiert wie ein Mensch (`tools/flow.mjs`, 56 Fahrten je Fassung): Kurze Wellen schüttelten nur, und an Mauern prallte man gegen die nächste Wand und stand. An Mauern lagen die meisten Stürze (24), jetzt kaum noch einer. Stillstand 4,0 auf 2,8 % der Zeit, Holpern 5,5 auf 4,6 je 100 m, Tempo 10,5 auf 11,2 m/s. |
| `HARD` nach Messung, weit draußen öfter | Von 19 als schwer geführten Formen warf gut die Hälfte einen Geübten nie ab, deshalb wurde es weit draußen kaum schwerer. Jetzt stehen dort nur Formen mit 8 bis 40 Stürzen je 100 Fahrten. Kilometer 1 bis 4 gleich schwer (0,36 Stürze je km), Kilometer 5 bis 8 von 0,43 auf 0,61. Noch mehr davon kostete Abwechslung: 52 statt 55 verschiedene Formen auf 6 km (vorher 62). |
| Kamera zieht schon beim Steigen auf | Mit dem Super war vorher 10 % der Zeit keine Linie im Bild, jetzt unter 1 %. |
| Schwerer Weg über dem leichten, mit Herz am Ende | Können soll sich lohnen. Unter 3 m Abstand stößt man unten mit dem Kopf an, ohne Auffahrt trifft der Helm die Kante. Nach dem ruhigeren Tempo holte Vollgas das Herz auf den Bögen fast immer und auf den Zinnen oft. Die Bögen sind jetzt runder, und das Herz hängt dort, wo man nur langsam hinkommt. |
| Anlauf nie über einen Buckel | Wer in der Luft ist, wird nicht schneller. Mit Buckeln blieben Testfahrten stecken. |
| Bergauf höchstens 52 Grad | damit man auch aus dem Stand wieder herauskommt |
| Letzter Versuch und beste Fahrt als Gegner | Man sieht sofort, ob man besser wird. Stürze zählen nicht als Zeit, die Uhr springt mit zurück. |
| Ein Gemälde bleibt rund drei Minuten (2,3 km), ganz früher eine halbe (357 m) | Der Nutzer wollte viel seltener wechseln, auch wenn man das Ende dann vielleicht nie erreicht. Die Musikstücke dauern 79 bis 242 Sekunden und brachen vorher fast immer ab. |
| Das Gemälde endet mit seinem Musikstück | Der Nutzer: Musikwechsel und Hintergrundwechsel passen nicht zusammen. Am Tor taten sie es immer (gemessen: Bild sofort, Musik nach 0,2 s). Aber die Länge eines Gemäldes war gewürfelt, das Stück fing mittendrin von vorn an oder brach ab. Jetzt legt das Spiel das Tor dorthin, wo das Stück ausklingt. Gemessen mit `tools/music.mjs`: meist zwischen 10 s davor und 30 s danach, weil Stürze dazwischenkommen. Die Lücke füllt die Promenade, wie zwischen den Bildern der Ausstellung. |
| Der Anfang des Bergkönigs ist lauter | Seine ersten acht Sekunden sind rund 15 dB leiser als die anderen Stücke im Schnitt. Neben dem Motor klang es, als käme am Tor keine Musik. Er wächst weiter bis zum Schluss, nur nicht mehr aus der Stille. |
| Das Spiel erfindet mehr als die Hälfte der Strecke selbst (`invent.js`) | Der Nutzer: nicht vordefinierte Passagen immer wieder, sondern Linien, die wie bei einer Funktion gezeichnet werden. Reine Zufallslinien sahen nach Rauschen aus, deshalb ein Motiv, das verändert wiederkommt. Gemessen auf 52 km: 57 % erfunden, ein Sturz alle 3,5 bis 4,7 km bei einem geübten Testfahrer, kein Hängenbleiben. |
| Riesensturz als Turm mit Stockwerken | Der Nutzer wollte einen riesigen Dropper mit großer Wand, einfach nur fallen sei aber langweilig. Der erste Entwurf war ein freier Fall, dabei stürzten 63 % kopfüber. Jetzt wechseln Rampen, Trichter, Kreise und schwebende Linien. Ein Testfahrer mit menschlicher Reaktion kommt beim ersten Versuch in 76 % der Fälle heil hinunter, mit Vollgas in 32 %. Der Flitzer schafft alle 160 geprüften Türme, die übrigen 21 Fahrzeuge zusammen 503 von 504. Frühere Fehler: Kreise dicht an der Wand (man steckte fest), eine Rampe hinter dem Trichter (man fiel mit dem Kopf voran an die Wand), Linien, die steil statt flach enden, und Linien, die durch die Wand ragten. |
| Eine Stelle, an der es rückwärts weitergeht | Wunsch des Nutzers. Beim ersten Mal steht ein Satz da, sonst sucht man den Weg vorwärts. |
| Schwierigkeit folgt ein wenig den letzten fünf Fahrten | Vom Nutzer so gewählt. Der Schnitt und nicht der Rekord, damit es auch wieder leichter wird. |
| Für langsame und schnelle Fahrzeuge dieselbe Strecke | Der Nutzer: Die Schnellen springen vielleicht über Hügel, die Langsamen fahren darüber. |
| Ein Leben je Kilometer zurück | Vorher alle 350 m. Die Fahrten sollen schwerer werden, und ein Kilometer ist eine Marke, die man sieht. |
| Der Riss am Ende eines Gemäldes statt als eigene Welt | So wechselt die Musik nur einmal. Zum ersten Mal kommt er weiter nach etwa 4,5 km. |
| Rekord „Meiste Welten“ beginnt neu | Mit langen Gemälden wäre der alte nicht mehr zu schlagen. Er liegt weiter im Spielstand (`top.many`). |
| Jedes Gemälde hat eigene Formen | Sonst sehen die Welten nur verschieden aus und fahren sich gleich. |
| Entdeckungen ohne Hinweis, was fehlt | Neugier statt Liste zum Abarbeiten. |
| Auf neuen Strecken immer ein Gegner | Der Nutzer wollte Endlos spannender und einen Geist darin. Eine aufgezeichnete Fahrt gibt es auf einer neuen Strecke nicht, deshalb fährt er wirklich, mit verzögerter, leicht unruhiger Hand. Gemessen über je rund 30 km: Ein geübter Testfahrer hat ihn 35 % der Zeit vor sich, ein Anfänger 61 %, ein guter 24 %, gut die Hälfte der Zeit ist er keine 30 m entfernt. Er selbst stürzt etwas seltener als ein Geübter. |
| Der Gegner geht zuerst, wenn das Handy nicht mitkommt | Er war nur gewünscht, solange alles flüssig bleibt. Gemessen in Chromium mit halb gebremstem Prozessor: je Bild 1,8 statt 1,3 ms, bei sechsfach gebremstem 7 bis 8 statt 5 ms, und doppelt so viele Bilder über 16 ms (60 bis 77 statt 26 bis 30 von rund 600). Erst wird das Bild gröber, dann fährt er nicht mehr mit. |
| Riesenbahn und Riesenkugeln als fünfte und sechste große Stelle | Vom Nutzer gewählt. Die Riesenbahn hatte zuerst drei gleich weite Hügel und war lang und eintönig, jetzt kommt nach dem weiten ein schärferer. Die Kugeln hingen zuerst so tief, dass 31 % der Testfahrten mit dem Kopf dagegenstießen, jetzt 2 %. Ganze Fahrten sind dadurch weder schwerer noch leichter geworden. |

## Zur Musik

| Entscheidung | Grund |
|---|---|
| Ein eigener Modus statt Endlos | Der Nutzer wollte zuerst Endlos zur Musik und fragte dann selbst, ob es Endlos verdirbt. Ja: Dort zählen freie Linien, große Stellen und Meter. Hier zählt nur der Takt. |
| Zuerst die Fahrt über goldene Leisten, bei der man nur zusieht | Der Nutzer fand die Linie zum Selbstfahren etwas langweilig und das Video vom Bergkönig über einzelne Leisten großartig. Nachfahren kann so etwas niemand, darum fährt es von selbst. |
| „Selbst fahren“ bleibt, aber eine Seite tiefer | Nichts ungefragt entfernen, und es bringt keine zweite Karte bei jedem Gemälde. |
| Beim Selbstfahren eine Linie statt einzelner Leisten | Wunsch des Nutzers. Aus einzelnen Stücken wurde sie außerdem unfahrbar, sobald jemand etwas früher oder später kam. |
| Nicht jeder Ton bekommt eine Leiste, sondern die, die man als Takt spürt | Im Mittel drei bis vier je Sekunde, wie beim Bergkönig. Alle Töne wären sechs, dann zittert es nur. |
| Sechs ausgesuchte Fahrten je Stück statt freiem Würfeln | Gemessen (`tools/bars.mjs`, wenig ist gut): Ausgesuchte liegen im Mittel bei 2,8, die Handarbeit beim Bergkönig bei 5,3. Außerdem sind die sechs untereinander verschieden. |
| Gleiche Musik, gleiche Figur | Wunsch des Nutzers. Gewürfelte Figuren passten zwar zum Takt, aber nur 12 % der wiederkehrenden Stellen sahen wieder so aus wie beim ersten Mal, jetzt sind es 89 % (ein, zwei Töne Versatz erlaubt). Wiederholungen erkennt `tools/again.py` an Harmonie und Rhythmus, bei Carmen und Baba Jaga stimmt es mit dem Aufbau der Stücke überein. Unter 7 Sekunden Abstand zählt es nicht, sonst wären getragene Stücke eine einzige Wiederholung. |
| Elf Arten von Figuren, je Fahrt eine eigene Zuordnung | Zuerst hatten alle Stücke dieselben vier wie der Bergkönig (Looping, Schacht, Treppe, Salto), das wäre schnell eintönig geworden. |
| Lange Fahrzeuge zählen bei der Auswahl mit | Mond, Buggy, Brocken und Chopper tauchten sonst in engen Kehren mit einem Rad in die Leiste ein. |
| Karte beim Gemälde statt Knopf auf dem Start | Der Start soll leer bleiben, und jedes Gemälde hat genau ein Stück. |
| Höchstens 15 m/s, die Linie hilft etwas nach | Strecke und Zeit hängen am Tempo. Ohne Grenze war die Rakete nach einer Minute weit vor der Musik. |
| Wer mehr als 0,7 s daneben liegt, bekommt die Strecke außerhalb des Bildes neu | So passt es auch nach Bremsen, Pause oder Sturz gleich wieder. Vor den Augen ändert sich nichts. |
| Gemessen, nicht geschätzt | `tools/concert.mjs` zählt, wie viele Schläge man als Stoß oder Absprung spürt. Nur mit Gas 94 bis 96 %, mit menschlicher Hand 83 bis 88 %, nachlässig 73 bis 80 %, durch Zufall etwa 30 %. |
| Keine Sterne, keine Bestzeit | Wer im Takt bleibt, ist immer gleich schnell. Eine Note für den Takt wäre eine Prüfung, gewollt war Spaß. |
| Beim Stierkampf bleibt das Vorspiel zu Carmen | Gewünscht war die Habanera. Freie Aufnahmen davon sind rund 100 Jahre alt und rauschen, der Nutzer wollte dafür keinen großen Aufwand. |
| Die modernen Songs gehören nicht dazu | Zu jedem Gemälde gehört ein Stück, die modernen gehören zu keinem. |

## Aussehen und Ton

| Entscheidung | Grund |
|---|---|
| „Nachts im Museum“ (Januar 2027) | Der Nutzer wollte ein Aussehen auf dem Niveau der besten Spiele für das iPhone, edel und ruhig. Drei Richtungen waren als bewegte Entwürfe zu sehen: die Sammlung (dunkle Wand, Goldrahmen), ein helles Atelier und das unfertige Bild. Gewählt wurde die Sammlung als Rahmen mit dem unfertigen Bild als Idee. Vorher waren es cremefarbene Schilder, eine gelbe Fahrkarte und eine rote Tapete: viele Teile, die alle gleich laut waren. |
| Das Gemälde entsteht beim Fahren | Es gibt dem Fahren einen Sinn, den man sieht, und macht den Weg voraus ruhig: Dort ist das Bild dunkel, und die Schiene ist die hellste Linie. Kein neuer Knopf, keine neue Regel. |
| Nicht in 3D | gefragt und geprüft: Es würde Akku und Ladezeit kosten, brächte beim Fahren von der Seite nichts und gefährdete ein Fahrgefühl, das stimmt. Nur Rahmen, Wand und Podest sind einmal im 3D-Programm gerechnete Bilder. |
| „Museum“ mit echten Gemälden | Der Look davor wirkte künstlich und ohne Charakter. Ganz früher gab es Plakate mit Papierkorn und ausgeschnittene Landschaften. |
| Gegner ohne Lack, hell mit dunklem Rand | Auf manchen Gemälden war er kaum zu sehen und mit dem eigenen Fahrzeug zu verwechseln. |
| Orchester, zu jedem Gemälde ein Stück | Der Nutzer mag es sehr. Die alten Songs bleiben unter „Modern“. |
| Motor rau, aber nicht laut | mehrmals nachgestellt |
| „Gefallener Engel“ (Cabanel), „Toledo“ (El Greco), „Stierkampf“ (Goya) | Der Nutzer hat sich den Engel mit der Träne gewünscht, dazu ein, zwei andere und drei berühmte Stücke. Jede Strecke nimmt eine Form aus dem Bild auf: Flügel und Federn, Dächer und Stadtmauer, Hörner und rotes Tuch. Vom Engel ist der obere Teil zu sehen, damit das Auge in der Mitte liegt. |
| Bildunterschrift unten links beim Fahren | Wunsch des Nutzers: Man will wissen, was man sieht und hört. Der erste Entwurf war ein cremefarbenes Schild und verdeckte die Knöpfe zum Lehnen, jetzt ist es eine schmale Zeile darunter. |
| Gemälde „Regenbogen“ mit fünf kurzen, sehr schweren Strecken | Als Einziges aus der letzten Erweiterung behalten: Es bringt keinen neuen Knopf mit. Die Wand im „Doppelbogen“ ist so hoch, weil schnelle Fahrzeuge sonst darüberflogen und den inneren Bogen ausließen. |
| Aufgeräumt: Start mit vier Zielen, Streckenkarten nur mit Name und Sternen, „Mehr“ und „Rekorde“ | Der Nutzer fand das Spiel zu überladen. Entfallen ist auf den Karten nur, was beim Fahren oben steht (Ziel, Bestzeit), und der kleine Umriss der Strecke. Alles andere liegt eine Seite tiefer. |

## Verworfen, nicht wieder vorschlagen

| Idee | Warum nicht |
|---|---|
| Trampolin, Turbo, Sägen, Dornen | gab es, auf Wunsch wieder raus |
| Wippen in Endlos | gab es kurz, nicht gewünscht |
| Zweiter Weg, bei dem man rückwärts zurückrollt und umkehrt (`wende`) | sieben Stürze je Fahrt, und wer zurückrollte, fiel hinten aus der Strecke |
| Sich ganz an Bike Race messen (1,3-faches Tempo) | war zu schnell zum Beherrschen |
| Zombie als Fahrzeug | nicht gewünscht |
| Viele Loopings | man fährt nur mit Gas durch |
| Wahl von Lack, Felgen, Mustern | zu viele Einstellungen |
| Selbst erzeugte Musik im 8-Bit-Stil | klang für den Nutzer seltsam |
| NCS-Musik | braucht in Spielen eine Lizenz |
| Schwanensee | gewünscht, aber keine gut klingende freie Aufnahme gefunden: Eine von etwa 1910 knistert stark, die späteren auf Wikimedia und archive.org (1933 bis 1958) sind nur in der EU frei, nicht in den USA, wo GitHub Pages liegt. Stattdessen die Mondscheinsonate, die der Nutzer auch mag, und zwar der stürmische dritte Satz: Er passt besser zum Fahren und zum gefallenen Engel als der leise erste |
| Prokofjew (Romeo und Julia), Schostakowitsch | gewünscht, die Werke selbst sind noch geschützt |
| Gefüllter Boden statt Linie | Geist-Fahrzeuge passen dann nicht |
| Selbst gemalte oder erzeugte Landschaften | wirkten künstlich |
| Meerjungfrau, Teppich, Phönix, Drache, Autos mit Gesicht | gebaut und wieder herausgenommen: die Garage war voll genug |
| Holzbock, Retro, Roller, Akrobat, Krebs, Chopper, Mondauto, Brocken, Ninja | fuhren fast wie ein anderes, siehe „Fahrzeuge und Ziele“ |
| Taschenuhr mit Hase (Zeit läuft in der Luft langsamer), Falke (stürzt hinab) als Fahrzeuge | gebaut und gemessen: Der Hase kam weder öfter an noch früher, der Falke war nur an einzelnen Hängen schneller (im Mittel 3 %) |
| Platz auf jeder Strecke | gebaut und herausgenommen: Das Spiel wurde zu voll. Der „Große Preis“ ging damals mit, das spätere „Rennen“ ist etwas anderes und ausdrücklich gewünscht |
| Irrgarten mit Schlüsseln und Toren, Tricks als Lehrgang | angefangen und auf Wunsch gestoppt, aus demselben Grund |
| Strecke des Tages | gefragt und abgelehnt |

## Fehler, die nicht wiederkommen dürfen

- Ein doppelter Tipp auf „Endlos“ brachte den Start durcheinander.
- Fenster öffneten sich unten statt oben.
- Ruckeln beim Tor und beim Auftauchen neuer Dinge: Alles wird vorab gemalt.
- Listen ließen sich hochkant nicht wischen.
- Mehrere neue Fahrzeuge auf einmal wurden nicht alle genannt.
- Ein Knopf reagierte nicht, solange der andere Daumen auf Gas lag.
- „Ansturm“ war auf dem normalen Weg nicht zu schaffen: Der Heimweg führte an der unsichtbaren Wand hinter dem Start vorbei und blieb dort hängen. Der Testfahrer hatte einen Trick gefunden, darum fiel es nicht auf. Der Start liegt jetzt unter dem Heimweg, das Ziel links davon, und ein Test prüft alle festen Strecken.

## Nicht geprüft

Die Fahrten rechnet ein Testfahrer am Computer. Fahrgefühl, Tempo und Ton beurteilt nur der Nutzer auf seinem Handy.
