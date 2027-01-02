# Funkels Lesereise

Lesen-lern-Spiel für Kinder ab ca. 3 Jahren – eine einzige HTML-Datei, keine Abhängigkeiten. Auch ohne Internet spielbar (siehe „Für unterwegs“).

## Das Zauberbuch (Start)
Nach dem Start-Knopf begrüßt Ulla, die Erzähl-Eule, das Kind und macht ein großes Buch auf. Jede Doppelseite ist eine Titelseite:
Seite 1 ist das Lesespiel mit Funkel (Startbild mit den Stationen), danach kommt je ein Märchen. Blättern wie in einem echten Buch: die Seite mit
dem Finger ziehen (sie folgt dem Finger) oder die runden Ecken antippen; antippen sonst irgendwo öffnet die Seite. Ulla liest beim
Blättern den Titel vor und zeigt nach einer Weile, wie man blättert. Nach einem Märchen geht es zurück auf dieselbe Seite.

**Inhaltsverzeichnis, Kapitel und Lesezeichen** (Code zwischen `/*BUCHNAV>*/` … `/*<BUCHNAV*/`): Die erste Doppelseite ist das
Inhaltsverzeichnis (Kapitel mit Seitenzahl, rechts „Neu im Zauberbuch“ und das Lesezeichen). Jedes Kapitel beginnt mit einer
Kapitelseite: links ein Bild, rechts runde Miniaturen aller Geschichten des Kapitels (Stern = schon gehört, Leuchten = noch neu).
Ab 16 Geschichten entfällt das Bild, und die Miniaturen verteilen sich auf beide Seiten, damit sie für kleine Finger groß bleiben (`bKapSplit`).
Bunte Leder-Fähnchen am Buchrand springen zu den Kapiteln. Das samtblaue Lesezeichen mit Gold-Rosette guckt oben aus dem
Buch: antippen = dorthin blättern, auf das offene Buch ziehen = dort hineinlegen (Standard: die neueste Geschichte).
Weite Sprünge blättern mehrere Seiten auf einmal durch. **Neue Geschichte:** in `bMainTales` anhängen und die id in
`KAPITEL` eintragen – sonst landet sie im Kapitel „Neue Geschichten“ am Ende.

## Startbild
Gemacht für eine Dreijährige: fünf große Orte, hinter dreien davon eine Gruppe mit höchstens vier weiteren (Block `STARTBILD` in `index.html`, Listen `ORTE` und `GEBIETE`, Bildschirm `#gebiet`). Kein Spiel fehlt:
- **Lauschwald:** Flüsterwald, Echotal (Berge), Zaubertrommel, Zauberkarten (Picknickdecke).
- **Buchstabenschloss:** Mondwiese (Apfelbaum mit Mond), Sternenturm, Zauberbrücke, Glitzerstrand. Hier hängen auch ihre Buchstaben als Wimpel (antippen = Laut).
- **Einhörner:** Funkel = Pflegen, Regenbogen = Spielen, Stall = Einhornwiese mit allen, Ballon = Zauberreise.
- **Zauberbuch** (Ulla) und **Eefjes Haus** (Alle ins Bett bringen) öffnen sich direkt.

Das Zahnrad ist unten links. Ab 17 Uhr (`gnAbend`) ist es Abend: Sternenhimmel, dunklere Farben, Licht in den Fenstern. Orte stehen in Prozent des Bildschirms auf ihrem Fußpunkt.
Namensschilder zeigt oder versteckt der Elternbereich (`S.namen`, anfangs an); der Text kommt aus den Listen („Name: was man dort tut“), `NAMPOS` rückt ein Schild zurecht.
**Wenig auf einmal** ist die Regel für alles Neue: höchstens fünf Orte, sechs Muscheln (`SEITE`), vier Einhörner zur Auswahl; der runde Pfeil (`blaettKnopf`) bringt die nächsten. In den Buchstabenspielen gibt es zwei Antworten, ab `WAHL_3` richtigen in dieser Stufe drei (`wahlN`).
Jedes Buchstabenspiel spielt an seinem Ort: `OBILD` malt das Bild dahinter (`ortBild()`), auch hier mit Tag und Abend. Dieselbe Landschaft liegt hinter Start, Rundenende, Einhornwiese, Zauberreise und Zauberbuch (`GRUND`, `tagBild()`). Was gefragt ist, liegt immer auf einer hellen Karte.
Nach einem neuen Ort `node tests/startbild.js` laufen lassen.

## Eigene Bilder
`BILD` in `index.html` (Block `BILDER`) hat zu einem Emoji eine eigene Zeichnung im Feld 100×100; Umriss und runde Ecken kommen von `bild()`. Was noch keine hat, bleibt Emoji.
Stehen mehrere Bilder zur Wahl, wird nur gezeichnet, wenn alle eine Zeichnung haben (`bilder()`): sonst verrät der Stil die Antwort. Alle Wörter von Zaubertrommel, Mondwiese, Echotal und Sternenturm und alle Freunde am Glitzerstrand sind gezeichnet. Ein neues Wort in `WORDS` braucht also auch eine Zeichnung.
Neue Zeichnung = ein Eintrag in `BILD`, dann `node tests/bilder.js`.

**Gemalte Bilder der Familie** (`MAL`, Block `MALBILD`): Eefje winkt auf dem Startbild und klatscht oder hüpft nach jeder Runde (`eefBild()`, eine eigene Ebene, unabhängig von der Landschaft dahinter). Regenbogenwiese, Sternenmeer und Wolkengarten sind Hintergründe der Zauberreise (`ort` und `flug` in `TRIPS`). Die Bilder stecken als WebP in der Seite, weil offline nur die Seite selbst gespeichert ist. Test: `node tests/mal-bilder.js`.

## Stationen
1. **Flüsterwald (Laute hören)** – Laut hören, Buchstaben finden
2. **Mondwiese (Anlaut)** – Womit fängt das Wort an?
3. **Zauberbrücke (Zusammenschieben)** – zwei Laute zu einer Silbe verbinden (M + A → MA)
4. **Sternenturm (Wörter lesen)** – Wort in farbigen Silben lesen, passendes Bild antippen
5. **Glitzerstrand (Buchstaben malen)** – Buchstaben mit dem Finger in den Sand malen, Strich für Strich in der richtigen Reihenfolge und Richtung. Aus jedem fertigen Buchstaben hüpft ein Freund (`FREUND`: M → Maus) und zieht an ihren eigenen Strand (`strand()`, Knopf 🏝️ unter den Muscheln): antippen = er sagt, wer er ist. Je fünf goldene Muscheln füllen die Schatzkiste (`S.kiste`); darin ist neuer Schmuck für die Einhörner (`SCHATZ`), der danach auf der Einhornwiese im Regal links liegt. Sind alle 30 da, gibt es ein Strandfest (🎉 = noch einmal). Neben dem Strandknopf warten Gesichter (`NAMEN`: Eefje, Mama, Papa, Boris, Socke): antippen = den ganzen Namen Buchstabe für Buchstabe malen, danach glitzert er und die Figur steht am Strand (`S.nm`). Ein angefangener Name geht dort weiter, wo sie aufgehört hat; ein ganzer Name zählt einen Stern.
   Das Kind sucht sich jede Muschel selbst aus: das ganze Alphabet mit Ä Ö Ü und ß, unabhängig von der Stufe. Eine Muschel leuchtet als Vorschlag (neue oder schwere Buchstaben),
   gemalte Muscheln werden golden (`S.tr`), 🐚 führt zurück zur Auswahl. C Q V X Y ß gibt es nur hier (`RARE`), sie sprechen Name und Beispielwort (`abc_…`).
   Der grüne Punkt zeigt, wo es weitergeht; absetzen ist erlaubt, daneben malen wird nicht bestraft, und nach 7 s oder zwei Fehlversuchen zeigt ein 👆 den Weg.
   Bei „Groß und klein“ kommen auch kleine Buchstaben. Das Malen zählt Sterne, aber nicht für den Aufstieg in die nächste Buchstaben-Stufe. Strichfolgen: `GLYPH`.
6. **Echotal (Reime)** – „Hase“ hören und „Nase“ finden. Nur mit den Ohren: jedes Bild wird vorgesprochen, es gibt nichts zu lesen. Erst zwei Bilder, wenn es sicher klappt drei (`S.rz`).
   Nach einem Fehltipp hört sie beide Wörter noch einmal, dann leuchtet das richtige Bild. Neue Reime: `RHYMES` (nur reine Reime mit gleicher Vokallänge, mit vorhandener `wort_`-Aufnahme).
7. **Zaubertrommel (Silben)** – ein Wort in Silben trommeln: Ba-na-ne. Jeder Schlag spricht die nächste Silbe, die Kreise zeigen, wie viele es sind. Falsch machen kann man nichts;
   die ersten zwei Wörter einer Runde werden vorgetrommelt. Wörter: `TRM_W`. Beide Hörspiele zählen Sterne, aber nicht für die Buchstaben-Stufe.
8. **Zauberkarten (gleiche Bilder finden)** – Code zwischen `/*ZAUBERKARTEN>*/` … `/*<ZAUBERKARTEN*/`. Erst liegen alle Karten offen, dann drehen sie sich um. Jedes Bild sagt beim Aufdecken seinen Namen; es gibt kein Verlieren und keine Zeit.
   Los geht es mit zwei Paaren (4 Karten). Klappt es gut, wird es ein Paar mehr, höchstens vier (8 Karten, `S.memo`), war es schwer, eins weniger. Nach zwei Fehlversuchen mit demselben Bild oder längerem Warten leuchtet die passende Karte.
   Der letzte Tisch einer Runde zeigt ihre eigenen Einhörner, sobald genug verschiedenfarbige da sind. Ein Tisch dauert länger als ein Buchstabe, deshalb hat eine Runde weniger Tische als Aufgaben (`rLen`: 3 statt 5).
   Sehr ähnliche Bilder liegen nie zusammen (`MEM_NAH`, neue Trommelwörter dort einsortieren). Zählt Sterne, aber nicht für die Buchstaben-Stufe. Die gemalten Bilder (`MEMBILD`, nur für diese Karten; die Wörterspiele behalten die Zeichnungen aus `BILD`) stecken in `index.html` und gehen ohne Internet. `python tools/zauberkarten.py BOGEN.png WORT WORT …` schneidet sie aus einem gemalten Bogen aus; ohne Gemälde erscheint die Zeichnung. Test: `node tests/zauberkarten.js`.

Buchstaben kommen in fünf Stufen dazu: `M A L O I` → `S N E` → `R T U` → `D H P F` → `B K W G Z`.

**Schwere Buchstaben:** Das Spiel merkt sich je Buchstabe die letzten 6 ersten Antworten (`S.lt`, aus Flüsterwald, Mondwiese und Zauberbrücke, nur Buchstaben der aktiven Stufen).
Sind mindestens 2 davon falsch, gilt der Buchstabe als schwer und kommt in allen fünf Buchstaben-Stationen öfter dran (knapp jede zweite Aufgabe), bis er wieder klappt.
Die Liste steht im Elternbereich, auch mit dem Buchstaben, auf den stattdessen öfter getippt wird. Sternenturm und Glitzerstrand üben mit, zählen aber nicht.

## Einhörner
Funkel und 15 Einhorn-Freundinnen. Nach jeder geschafften Runde kommt eine neue dazu – jede mit eigener kleiner
Geschichte und Animation (aus der Wolke, vom Regenbogen, hinter dem Mond …). Auf der Einhornwiese (der Stall auf dem Startbild) wohnen alle;
antippen = zu ihr gehen. Nach jeder richtigen Antwort fliegt ein Einhorn mit Glitzerspur vorbei.

**Einhörner pflegen** (Code zwischen `/*PFLEGE>*/` … `/*<PFLEGE*/`): freies Spiel ohne Punkte und ohne Falsch. Vom Regal zum Einhorn ziehen: Apfel, Karotte oder
Erdbeere füttern, mit der Bürste die Flecken wegbürsten, Schleife, Blume, Krone und Schmetterling anstecken (sie bleiben, wo sie hingelegt werden, und das Einhorn trägt sie überall,
auch in den Märchen; wieder wegziehen nimmt sie ab, höchstens 10), mit der Decke schlafen legen (Schlafmelodie, antippen weckt sie). Nur antippen geht auch: dann fliegt das Ding von selbst hin.
Nach 7 s zeigt ein 👆 etwas, das noch nicht ausprobiert wurde. Gespeichert in `S.deko`.
Der Baum oben rechts zeigt sechs Orte zum Pflegen als große Bilder, der Regenbogen die vier zum Spielen (`pflKarten`). Jeder Ort hat ein Regal mit höchstens fünf Dingen auf einmal; der runde Knopf daran dreht es zur anderen Hälfte (`PFL_H2`), und was sich das Einhorn wünscht, kommt von selbst nach vorn: **Wiese** (oben beschrieben); **Bad** (mit dem Schwamm einschäumen, abduschen, mit dem Handtuch abtrocknen, Quietscheenten in die Wanne setzen,
drei Zauber-Shampoos färben Mähne und Schweif, dieselbe Flasche noch einmal = alte Farbe zurück, gespeichert in `S.farbe`); **Tierarzt** (Kratzer mit Pflastern zukleben, Fieber messen, mit Honig heilen, Herz abhören, Bein verbinden);
**Fohlen** (jedes Einhorn hat eins in seinen Farben, `foalSVG`: Milchflasche, Schnuller, Rassel, Ball, Schmuck, schlafen legen; die Mama steht daneben);
**Teeparty** (das Einhorn und bis zu zwei Gäste am Tisch, zuerst geschmückte: Tee einschenken, Torte, Kekse und Erdbeeren verteilen, Zucker, Partyhüte, Musik zum Tanzen; haben alle gegessen und getrunken, gibt es ein kleines Feuerwerk);
**Garten** (Karotten, Erdbeeren und Blumen säen, mit Wasser oder Sonne in drei Schritten wachsen lassen, ernten und dem Einhorn geben; vier Beete für alle Einhörner gemeinsam, gespeichert in `S.beet`).

**Mit den Einhörnern spielen** (Code zwischen `/*SPIELORTE>*/` … `/*<SPIELORTE*/`, Stil bei `/*SPIELORTE-CSS>*/`): Der Regenbogen auf der Einhorn-Seite oder oben rechts bei der Pflege zeigt vier Orte, auch hier kein Verlieren, keine Zeit, keine Punkte:
**Zimmer** (`stall`: Bett, Teddy, Lichterkette, Bild, Lampe, Teppich, Pflanze, Mobile und Wandfarbe aus dem Regal ins Zimmer ziehen, verschieben, zurück ins Regal ziehen; Antippen macht etwas: Lampe an und aus, anderes Bild, im Bett schläft das Einhorn.
Jedes Einhorn hat sein eigenes Zimmer, gespeichert in `S.stall`, höchstens 14 Dinge); **Regenbogenflug** (`flug`: das Einhorn fliegt zum Finger, malt einen Regenbogen und sammelt Sterne; nach je zehn fliegt jemand mit, nach dem dritten Gast gibt es ein Himmelsfest);
**Verstecken** (`such`: Horn oder Schweif guckt hinter Busch, Heuhaufen oder Wolke hervor; woanders tippen ist nie falsch, dort gucken Boris, Socke, ein Schmetterling oder ein Hase heraus; jedes dritte Mal versteckt sich das Fohlen);
**Einhorntanz** (`tanz`: fünf Tanzschritte im Takt; nach vier Schritten tanzen alle drei, auch Boris und Socke, genau ihren Tanz). Eigener Test: `node tests/einhorn-spielorte.js` (ein Teil allein: `… stall`).
**Wünsche**: Eine Gedankenblase zeigt, was das Einhorn als Nächstes möchte (`pflWahl`). Alles andere ist auch willkommen, die Blase bleibt dann einfach stehen. Jedes Einhorn hat ein Lieblingsessen (Nummer modulo 3).
Beim Tierarzt wechseln die Wehwehchen (Kratzer, Fieber, Schluckauf, Bauchweh, Splitter im Huf). Was ein Einhorn hat, samt Pflaster und Verband, bleibt beim Ortswechsel erhalten (`PFL_K`, bis das Spiel neu geladen wird);
wieder krank wird es erst, wenn es gesund war und neu aus der Herde ausgesucht wird. Ein ruhender Finger blockiert keinen zweiten (`pflFrei`).

## Zauberreise (der Ballon)
Einhorn aussuchen → Ort aussuchen (Zauberwald, Glitzermeer, Blumenwiese, Wolkenschloss, Zuckerland, Sternenreise) →
Ritt durch die Landschaft, unterwegs Glitzer fangen → am Ziel wartet ein kleines Abenteuer: Jemand braucht Hilfe
(Eule, Waldfee, Meerjungfrau, Papagei Polly, Marienkäfer, Schmetterling, Wolkenprinzessin, kleiner Drache, Bäcker-Bär,
Maus, Astronautin Mia, Sternchen). Drei Dinge werden gesucht – das Wort steht groß in Silbenfarben da und wird vorgelesen.
Zum Dank gibt es ein Geschenk für die Schatzkiste (🎁, 12 Geschenke, 2 Abenteuer je Ort). Danach freies Antippen.

## Märchenbuch (📖)
Sechs eigene Märchen, jedes in sieben Szenen interaktiv erzählt (antippen, alles einsammeln, wählen, suchen):
Die kleine Laterne · Die Prinzessin, die nicht lachen konnte · Die kleine Welle · Der Bär, der einen Mond backen wollte ·
Die Schneeflocke und der Frühling · Der kleine Drache und der Glitzer. Das gewählte Einhorn ist immer dabei.
Dazu „Flaumis weite Reise“ und „Eefje und der Zauberhut“: die kleine Hexe Eefje (gesprochen „Ehfje“) und ihr Kater Socke
jagen mit dem Einhorn ihrem Zauberhut hinterher (Teich, Apfelbaum, Wolken, Berg) und merken am Ende, dass der Zauber gar nicht im Hut
steckt. Neue Gesten dort: Laub vom Besen fegen (hin und her wischen) und mit dem Besen durch glitzernde Ringe fliegen (der Besen
folgt dem Finger, egal wo er aufgesetzt wird). Zum Schluss malt sie einen Glitzerkreis um den Mond, und die Flügel des Einhorns
schimmern in allen Farben.
„Eefje im tiefen Wald“: Am Waldrand findet Ehfje beim Blaubeerpflücken eine stachelige „Beere“ – den kleinen Igel Pieks, der sich verlaufen hat. Sie bringt ihn nach Hause: Zweige zur Seite schieben (mit dem Finger seitlich über den Vorhang aus Zweigen wischen, drei Lagen), mit dem leuchtenden Zauberfinger die Augen im Dunkeln anleuchten (Eichhörnchen, Maus und Ulla), von Stein zu Stein über den Bach hüpfen, den alten Baum Knorz kitzeln, bis die Glühwürmchen in seiner Krone aufwachen, und Pieks als Kugel den Weg zu seiner Familie hinunterschubsen (die Kugel folgt dem Finger am Weg entlang und rollt weiter, wenn man loslässt). Zum Schluss fliegt sie durch Glühwürmchen-Kreise heim.
„Eefje geht mit Boris spazieren“: Ehfje darf den Beagle Boris zum ersten Mal ganz allein führen – „Heute führe ich dich!“ Boris über den Rücken streicheln, bis er still hält (mit dem Finger hin und her über seinen Rücken fahren), im Park mit einem Zauber-Wirbelwind den Laubhaufen wegwirbeln, in dem er verschwunden ist (Kreise malen), auf der Wiese den Ball werfen (vom Ball aus nach oben wischen; der nächste Wurf geht erst, wenn Boris ihn zurückgebracht hat – beim dritten Mal kommt er mit einem riesigen Stock), mit Boris buddeln (immer wieder nach unten wischen oder tippen) und einen Knochen finden, am Teich die Leine festhalten, als er den Enten hinterher will (auf Ehfje drücken). Im Nebel hilft kein Zauber – Boris findet mit seiner Nase den Weg nach Hause (die Pfotenspur nachfahren). Zu Hause werden die Matschpfoten mit dem Handtuch sauber gerubbelt.
„Eefje und das Kreidemeer“: Auf dem weißen Kreideberg buddelt Boris einen Stein aus. Den Stein sauber reiben – darin steckt eine versteinerte Muschel. „Hier war vor langer Zeit ein Meer“, sagt Papa. Ehfje zaubert sich und das Einhorn winzig klein (alle Funkelsterne antippen) und fliegt auf dem Besen in die Muschel hinein, mitten ins uralte, warme Meer: mit dem Besen durch Blasenringe nach unten fliegen, dem winzigen Kalki seine Schildchen zurückbringen (die schwebenden Schildchen antippen), auf Ammos Spiralhaus die Spirale nachfahren (dann leuchtet es, und alle fahren Karussell) und auf die Zaubersanduhr drücken: Viel Zeit vergeht, die schlafenden Kalkis legen sich Schicht für Schicht übereinander – so ist der Kreideberg entstanden. Zu Hause malt Ehfje mit Kreide ein Einhorn für Janneke (die gepunkteten Linien mit dem Finger nachfahren; wo der Finger entlangfährt, erscheint der Kreidestrich, etwa die Hälfte reicht). „Klein ist ganz groß.“
„Eefje schmückt ihr Zimmer“: Weihnachten heißt bei Ehfje „Weihronte“ – egal wie oft Mama und Papa „Weihnachten“ sagen. Mit Papa den Staub von der alten Kiste vom Dachboden wischen (Hatschi – der Deckel springt auf), die Lichterkette von Haken zu Haken über das Fenster hängen (mit dem Finger von Haken zu Haken), einen Stern aus goldenem Papier malen (von Punkt zu Punkt), die Kugeln an Mamas kleines Bäumchen hängen, ans Fenster hauchen und mit dem Finger eine Schneeflocke in die beschlagene Scheibe malen (neu: wo der Finger die Punkte entlangfährt, wird das Glas klar) – und draußen fängt es richtig an zu schneien. Kater Socke sitzt statt des Sterns oben auf dem Baum (antippen und kitzeln). Am Abend ist das Licht aus, die ganze Familie ist da, Ehfje hält den Finger auf den Schalter, alles leuchtet – und am Ende sagen alle „Frohe Weihronte!“
„Eefje backt Weihronte-Kekse“: Am Tag danach backt Ehfje mit Mama Weihnachtskekse – „Weihronte-Kekse“ natürlich. Das Mehl aus der Tüte in die Schüssel schütten (die Tüte über die Schüssel ziehen und still halten) – Puff! – und Kater Socke ist ganz weiß, ein „Weihronte-Schneekater“. Den Teig rühren (im Kreis); ihr Zauber lässt den Löffel allein sausen, und ein Klecks Teig landet auf Mamas Nase. Den Teig mit dem Nudelholz ausrollen (hin und her) – Socke läuft mitten darüber: „Weihronte-Pfoten!“. Stern, Herz, Mond und Baum auf den Teig ziehen (jedes Wort wird vorgelesen), und aus dem Pfotenabdruck wird auch ein Keks. Die Küchenuhr bis zum Stern drehen; die Kekse werden goldbraun, Papa kommt mit Janneke herein („Hier riecht es nach Weihnachten!“ – „Nach Weihronte!“). Neu: mit dem Spritzbeutel Zuckerguss auf den großen Stern spritzen (die Punkte nachfahren, wo der Finger entlangfährt, kommt der Guss heraus), dann zaubert Ehfje bunte Streusel auf alle Kekse. Zum Schluss fehlt der Mond-Keks: der Krümelspur folgen (die Krümel antippen) – bis zu Boris mit Krümeln auf der Nase. Am Abend leuchtet der Adventskranz, und diesmal ruft auch Mama „Frohe Weihronte!“.
„Eefjes Abenteuer zu Hause“: Ehfje steht schon fertig im Flur – aber heute ist die Kita zu. „Zu Hause gibt es gar keine Abenteuer!“ – „Abenteuer gibt es überall. Man muss sie nur finden.“ Mütze, Schal und Rucksack an die Haken ziehen, dann eine Höhle bauen: neu – die Sternendecke von ihrem Bett mit dem Finger von einem Stuhl zum anderen ziehen (die Decke folgt dem Finger, etwa 70 % reichen). In der dunklen Höhle leuchten Augen – mit dem Zauberfinger leuchten (der Teddy, Socke und Boris, der ihr über die Nase schleckt), und ihr Zauber lässt die Sterne an der Decke leuchten. Vor dem Mittagessen Hände waschen „wie in der Kita“: Seifenblasen antippen (die letzte landet auf Sockes Nase – Hatschi!). In der Küche die Nudeln im Topf umrühren; ihr Nudel-Zauber lässt die Nudeln auf die Teller hüpfen, eine landet auf dem Kopf von Boris. Zur Ruhezeit liest sie allen in der Höhle vor (umblättern), bis alle schlafen. Am Abend will Papa auch in die Höhle – bums, zu groß: auf die Höhle tippen, sie wächst, bis die ganze Familie hineinpasst. „Abenteuer gibt es nämlich überall.“
„Ehfje bei Oma und Opa“: Ehfje fliegt mit dem Einhorn ganz allein zu Oma Barbara (graue Haare, Brille) und Opa Herbert (hellbraune Haare, Schnurrbart, Brille). Dreimal an die grüne Tür klopfen (auf die Tür tippen) – Oma und Opa kommen heraus. Heute wird ein Kuchen gebacken, und danach gibt es High Tea („Ein Hai-Tee? Mit einem Hai?“). Eier, Mehl, Zucker und Butter in die Schüssel ziehen (jedes Wort wird vorgelesen), den Teig rühren – Oma: „In meinen Kuchen kommt ein anderer Zauber: eine Prise Liebe. Und ein bisschen Geduld.“ Opa schleckt den Löffel ab und hat einen Teig-Schnurrbart. In der guten Stube jede Tasse auf den Teller mit der gleichen Farbe stellen, auf dem fertigen Kuchen die Punkte antippen (Erdbeeren – eine stibitzt Opa: „Zuckersüß!“), beim High Tea die Rosenkanne über Opas blaue Tasse halten. Running Gag: „Wo ist denn meine Brille?“ – auf seinem Kopf, auf dem Horn des Einhorns, vom Tee beschlagen und am Ende auf seiner Nase. Zum Abschied den Finger lange auf Opa halten (Umarmung). „Das Warten war das Schönste. Weil ich bei euch war.“
„Ehfje und der erste Schnee“: Morgens ist es ganz still, und durch die Vorhänge kommt weißes Licht. Die Vorhänge aufziehen (neu: mit dem Finger zur Seite wischen, beide Vorhanghälften folgen dem Finger) – es hat geschneit! Ehfjes Zauber („Kribbel, krabbel, Winterkleid – Ehfje ist zum Schnee bereit!“) bringt Mütze und Schal, aber die Stiefel landen auf Socke. Im Garten knirscht der Schnee, Boris taucht in eine Schneewehe (nur sein Schwanz guckt heraus); drei Schneeflocken fangen (antippen) – unter der Lupe hat jede sechs Zacken, und keine ist wie die andere. Zwei Schneekugeln rollen (sie wachsen beim Rollen), dann Möhre, Papas alten Kochtopf und Ehfjes Besen zum Schneemann ziehen (neu: jedes Ding hat seinen eigenen Platz) – er heißt Pummel, und dein Einhorn knabbert an seiner Nase. Schneeballschlacht mit Papa (vom Schneeball nach oben wischen, dreimal), mit dem Holzschlitten den Hügel hinunterfahren (den Schlitten mit dem Finger den Weg entlang ziehen), mitten in einen Schneehaufen. Running Gag: Zweimal fällt der Schnee vom Baum auf Papas Kopf – beim dritten Mal ist Ehfje von oben bis unten weiß: „Jetzt bin ich ein Schneemann!“ Am Abend den Finger auf die Kakaotasse halten, bis Ehfjes Hände warm sind. Der Schneeball für Janneke auf dem Fensterbrett ist eine Pfütze geworden: Schnee ist gefrorenes Wasser, und wenn es warm wird, schmilzt er. „Schnee kann man nicht festhalten. Aber man kann mit ihm spielen, solange er da ist.“ Draußen im Mondschein zwinkert Pummel.
„Ehfje und das Herzlicht“: Ehfje ist jetzt die große Schwester. Sie will Mama ihr Einhorn-Bild zeigen (dreimal auf Mama tippen: „Mama, guck mal!“), aber Mama hat die weinende Janneke auf dem Arm – „Gleich, mein Schatz.“ Da grummelt es in Ehfjes Bauch, und über ihrem Kopf erscheint eine kleine graue Grummel-Wolke. Vor ihrer Höhle zaubert sie sich zurück zum Baby (einen Zauberkreis um Ehfje malen): Puff, ganz klein, mit Schnuller – aber Babys können nur „Ba, ba, ba!“ sagen, kommen nicht aufs Bett, und Socke ist plötzlich größer als sie. Also zaubert sie sich wieder groß, und der Schnuller landet in Sockes Maul. Papa: „Ein Grummel? Den kenne ich. Der darf da sein.“ Eine lange Umarmung (den Finger auf Papa halten), und die Wolke wird rosa und klein und zerplatzt in Herzchen. Dann hat Mama Zeit nur für Ehfje: im Fotobuch blättern (Baby-Ehfje auf Mamas Arm, in Papas Tragetuch, mit dem ersten Hexenhut) – „Du warst unser allererstes Baby.“ Am Abend zündet Mama Ehfjes Laterne an („Das ist meine Liebe für dich“), und Ehfje bringt das Licht zu Jannekes, Papas und Mamas Laterne (der Funke sitzt auf dem Finger). Ihr eigenes Licht wird dabei nicht kleiner: „Liebe ist wie ein Licht. Wenn man sie teilt, wird sie nicht weniger. Es wird nur heller.“ Mit der Rassel (schnell hin und her wackeln) bringt sie Janneke zum Lachen, und Janneke hält ihren Finger fest – „Du bist ihre große Schwester.“ Zum Schlafen ein Herz für die Familie malen; vor dem Fenster gehen ein großer und ein kleiner Stern auf.
„Ehfje und der Wutdrache“: Ehfje baut den allerhöchsten Turm der Welt (auf die Kiste tippen, ein Klotz fliegt hinauf) – da freut sich Boris so sehr, dass sein wedelnder Schwanz alles umwirft. In Ehfjes Bauch wird es heiß, und puff: Neben ihr sitzt ein kleiner roter Wutdrache, der schnaubt, stampft und faucht. Mit jeder wütenden Sache wird er größer – der Teddy fliegt in die Ecke, ein Zauber mit Wut im Bauch geht schief und die Klötze hüpfen wild durchs Zimmer –, bis er so groß ist wie Ehfje. Papa schimpft nicht: „Wütend sein ist in Ordnung. Das kennt jeder. Aber werfen und hauen, das geht nicht.“ Was Wutdrachen zähmt: stampfen (im Takt tippen, alle stampfen mit, das Zimmer wackelt, der Drache wird kleiner), der Drachenatem (den Finger lange auf Ehfje halten: sie atmet tief ein, ihr Bauch wird rund – dann pusten beide, und statt Feuer kommt ein Glitzerwind voller Seifenblasen) und sagen, was los ist (drei Gesichter an der Wand antippen: wütend, traurig, fröhlich – Ehfje und der Drache machen jedes Gesicht nach; „Ich bin wütend. Und ein bisschen traurig.“). Dann entschuldigt sie sich bei Boris (über seinen Rücken streicheln), der Drache wird orange und bekommt einen Namen: Fauchi. Zusammen bauen alle den Turm wieder auf (die Klötze antippen), Ehfjes ruhiger Zauber klappt jetzt (ein goldener Stern ganz oben), und als Boris wieder wedelt, wackelt der Turm – und bleibt stehen. „Und wenn er doch mal umfällt?“ – „Dann bauen wir ihn eben wieder auf. Zusammen.“ Am Abend Fauchi im Puppenbett in den Schlaf wiegen (hin und her wischen): „Stampfen! Pusten! Und sagen, was los ist.“
„Ehfje macht mit“: Kita-Tag. In der Garderobe Ehfjes Mantel an ihren Haken mit dem Einhorn ziehen; Lotte, die Erzieherin, begrüßt sie, Papa verabschiedet sich. Im Morgenkreis setzen sich alle auf den bunten Teppich – nur Ehfje bleibt am Maltisch: „Ich male lieber.“ Lotte drängt nicht: „Das ist in Ordnung. Du kannst erst mal zugucken.“ Die Kinder antippen: die Gruppe klatscht jeden Namen in Silben (Pep–pi–o, Nik–las, Mi–la) – und dann auch „Eh–fje!“; das Einhorn-Kissen bleibt für sie frei. Dann das große Regenbogen-Schwungtuch (neue Geste: mit dem Finger hoch und runter wischen): Ein Griff bleibt frei, und der Ball rollt immer wieder genau dort hinaus – zu Ehfje. Mila: „Willst du mitmachen? Da ist noch ein Griff frei.“ Ehfje entscheidet selbst, mit eigener Bedingung: „Aber nur, wenn ich den Ball aufs Tuch werfen darf!“ (Ball zurückziehen und loslassen – Treffer in der Mitte). Mit allen Griffen fliegt der Ball im Takt höher als je zuvor („Zusammen geht es viel höher!“), dann „Pilz!“: Alle sitzen unter dem Tuch, und diesmal machen alle bei Ehfjes Idee mit – einem Zauberhimmel (Sterne antippen). Beim Abholen den Freunden zuwinken (hin und her wischen); „Machst du morgen wieder mit?“ – „Manchmal. Und manchmal male ich lieber.“ – „Beides ist gut.“
„Ehfje und Peppio streiten sich“: Im Sandkasten kommt Peppio mit seiner Trommel; zusammen den Eimer füllen (schaufeln), Peppio stürzt einen Turm. Dann sehen beide gleichzeitig den großen gelben Bagger – „Meiner!“ – „Nein, meiner!“ –, sie ziehen und zerren, plumps: Der Bagger liegt umgekippt, die Burg ist kaputt, in Ehfjes Bauch wird es heiß (ein winziger Fauchi guckt heraus), Peppio weint. Papa urteilt nicht: erst durchatmen wie ein Drache (Finger lange auf Ehfje halten), dann der Erzählstein – wer ihn hält, erzählt, die anderen hören zu (den Stein von Peppio zu Ehfje ziehen): Peppio wollte einen Tunnel graben, Ehfje eine Straße bauen. „Ihr wollt also beide etwas bauen.“ Ehfjes Idee: abwechseln mit der Sanduhr (zweimal antippen); beim Warten gräbt sie schon ihre Straße – und sieht: Der Tunnel kann unter der Burg durch, die Straße führt hinein. Zusammen bauen, den Bagger die Straße entlang in den Tunnel fahren (nachfahren); Entschuldigung von beiden Seiten und Hände schütteln (schnell hin und her wackeln) mit eigenem Spruch; „Auch die besten Freunde streiten sich manchmal. Und dann vertragen sie sich wieder.“ Zum Sonnenuntergang trommelt Peppio, und der Bagger fährt im Takt durch den Tunnel.
„Ehfje und die Hasenohren“: Ehfje übt einen Wachse-Zauber für ihre kleine Blume, der Zauber funkelt noch an ihrem Finger – da kommt Papa: „Komm her, ich zieh dir die Ohren lang!“ Mit Papa dreimal an Ehfjes Ohren nach oben ziehen (neue Geste: den Finger auf ihren Kopf setzen und nach oben ziehen, ihr Kopf dehnt sich mit und schnellt zurück) – und der Zauber springt nicht zur Blume, sondern auf ihre Ohren: Plopp, plopp – Hasenohren! Im Badezimmerspiegel guckt ein Hase mit roten Zöpfen zurück; mit den Ohren wackeln (hin und her wischen), Socke schnappt nach der Ohrenspitze. Im Wohnzimmer hört sie plötzlich die leisen Sachen (Uhr, Fliege und den schnarchenden Boris antippen) – Hasen haben lange Ohren, um alles zu hören, und können sie drehen. Der Hexenhut passt nicht mehr (auf den Kopf ziehen: er wackelt auf den Ohrenspitzen und fällt herunter), ihr eigener Gegenzauber macht die Ohren noch länger, bis auf den Boden. Im alten Zauberbuch (Staub wegreiben, Hatschi!) steht der Gegenzauber in Bildern: ein großes Lachen, die Ohren sanft zurückdrücken, den Spruch rückwärts sagen – „Gnal nerho!“. Mit Papa kitzeln, puff – Ehfjes Ohren sind wieder normal … aber jetzt hat Papa Hasenohren. Mama und Janneke lachen; auf Papas Ohren tippen, boing, boing, puff. „Ohren langziehen nur noch ohne Zauberei.“ – „Und Zaubern nur noch ohne Ohrenziehen!“ Am nächsten Morgen wächst die Blume von allein, mit zwei langen Blättern wie Hasenohren.
„Ehfje auf dem Bauernhof“: Ehfje besucht mit Mama, Papa, Janneke und Boris den Bauernhof von Bäuerin Grete. Den schlafenden Hahn auf dem Zaunpfosten wecken (dreimal antippen – „Kikerikiii!“, Boris versteckt sich hinter Papa), im Hühnerstall auf die Hühner tippen: Sie stehen auf, darunter liegt ein Ei, das vorsichtig in den Korb fliegt – im letzten Nest schlüpft ein Küken und hüpft auf Boris’ Nase. Berta, die Kuh, melken (neue Geste: am Euter mit dem Finger nach unten streichen, jeder Strich spritzt Milch in den Eimer, bis er voll ist; Antippen geht auch), dem Schwein den Rücken kraulen, bis es sich in den Matsch plumpsen lässt (Boris bekommt alles ab), mit Boris als Hütehund die Schafe in den Pferch treiben (Pfotenspur nachfahren), lange auf den roten Knopf drücken, damit der Traktor anspringt, und am Abend Sahne zu Butter schütteln. Nebenbei: Der Hahn ist der Wecker, Hühner legen Eier, die Milch trinkt zuerst das Kälbchen, Matsch ist die Sonnencreme der Schweine, aus Wolle werden Pullover, aus Sahne wird Butter.
„Ehfje und das Einhorn-Baby“: Unter einer bunten Decke kichert jemand – Ehfjes Einhorn hat ein Baby, und das macht alle nach: „Wau!“ wie Boris, „Miau!“ wie Socke, „Huhu!“ wie Ulla. Hoch oben in einer dicken Wolke ruft es mit allen drei Stimmen nach Mama, aber die erkennt es erst an seiner eigenen: „Hüüü-hühü!“ Jede Szene hat zwei oder drei Handlungen hintereinander (zusammen 15): auf die Decke tippen und sie wegziehen, Flasche geben und den Bauch streicheln, Matsch abschrubben, ein Pflaster kleben, durch Wolkenringe fliegen, am Horn reiben, zudecken, drei Sterne ein Schlaflied spielen lassen. Drei Dinge darf sie wirklich aussuchen, und die Wahl bleibt: die Farbe der Mähne (rosa, blau, bunt – auch für das große Einhorn), das Pflaster (Herz oder Stern) und Schleife oder Blume. Schleife oder Blume trägt das Fohlen danach auch in der Einhorn-Pflege; die Mähnenfarbe bleibt dort nur, wenn das Einhorn noch keine eigene hat.
Niemand bleibt hängen: nach 7 s leuchtet das Richtige und die Bitte wird wiederholt, nach 2 falschen Tipps leuchtet es sofort,
nach 22 s löst sich die Szene selbst und das Märchen geht weiter. Dasselbe gilt für die Abenteuer auf den Reisen.

Mehrere Handlungen in einer Szene: `akt:[{s,h,a,enter,d,…}]` in der Szene (Block `AKTE` in index.html), die Clips heißen dann t2_<märchen>_3b, _3bh, _3bd1, _3c … Eine echte Wahl ist die Geste `wahl` (Haken `pick(id)`), ein Streichelfeld mit Ausschnitt ist `kraulen`.

**Neue Märchenbühne (inzwischen alle sechs: Die kleine Laterne, Die Prinzessin, die nicht lachen konnte, Die kleine Welle, Der Bär, der einen Mond backen wollte, Die Schneeflocke und der Frühling, Der kleine Drache und der Glitzer).** Jede Szene ist eine Bühne mit Tiefenebenen (Himmel, Ferne, Mitte, Spielebene,
Vordergrund) in CSS-3D: Das Buch klappt auf, die Kamera fliegt von Ort zu Ort, die Ebenen bewegen sich leicht mit dem Finger.
Eine Zeichenfläche darüber macht Licht und Dunkelheit (die Laterne leuchtet wirklich), Glühwürmchen, Wind, Blätter und Glitzer.
Alles ohne Bibliotheken, offline. Gesten (ein Finger): Staub wegreiben, gedrückt halten, ziehen und ablegen, einem Weg nachfahren,
wegwischen, antippen – und seit dem Bären-Märchen auch: etwas Rollendes fangen (wird in Fingernähe und nach jedem
Daneben-Tippen langsamer), ein Glas über eine Schüssel halten und ausgießen, an einem Seil ziehen und loslassen, im Kreis rühren
und Glitzer streuen (Finger schnell hin und her). Seit dem Drachen-Märchen: schnell nach oben wischen (pusten, auf Wunsch erst
gedrückt halten zum Luftholen), Nebel wegrubbeln, bis ein Bild darunter auftaucht (etwa 60 % reichen), mehrmals auf etwas tippen
(jedes Mal größer), Sterne der Reihe nach verbinden (der nächste blinkt) und Dinge in das passende Nest sortieren (falsch = sanft zurück). Seit dem Schneeflocken-Märchen: etwas Fallendes mit dem Finger lenken (die Flocke schwebt zum Finger und wird in seiner Nähe langsamer; landet sie daneben, pustet der Wind sie wieder hoch), einen Spross nach oben ziehen (der Stängel folgt dem Finger, oben gehen die Glöckchen auf; ein kurzes Ziehen reicht), ein graues Winterbild bunt malen (etwa 60 % reichen, dann breitet sich die Farbe aus), im Takt tippen (ein Specht klopft vor; Tipper nah am Takt leuchten golden, ungleichmäßige zählen auch, fünf reichen) und einen Tautropfen gedrückt halten, bis er als Nebel in eine Wolke steigt. Fortschritt bleibt erhalten, ab etwa zwei Dritteln macht es den Rest von selbst. Sicherheitsnetz für jede Geste: Beim Start zeigt ein Geisterfinger 👆 einmal die Bewegung; nach 7 s und
14,5 s zeigt er sie wieder und der Hinweis wird gesprochen; nach 2 Fehlversuchen sofort; nach 22 s macht die Szene es selbst
(spätestens nach 45 s). Was das Kind tut, löst das Nächste aus; die Erzählung danach ist in Stücke geteilt, damit Bild und
Stimme genau zusammenpassen. Aufnahmen: `t2_<märchen>_<szene>` (Erzählung), `…h` (Hinweis), `…d1, d2 …` (was passiert ist).

**Mitlesen.** Unten im Bild steht als eine Zeile, was gerade erzählt wird; das gesprochene Wort leuchtet auf. Der Elternbereich
schaltet den Text an und aus. Groß- oder Gemischtschreibung richtet sich nach „Schrift“ im Elternbereich. Gezeigt wird
„Eefje“, auch wenn der Sprechtext „Ehfje“ schreibt. Die Zeile verschwindet kurz nach dem letzten Wort und hält keinen Finger auf.
Liegt unten etwas zum Anfassen, steht die Zeile in dieser Szene oben unter dem Lesewort (`readPlace`). Code: `READ`, `readStep`.
Die Wortzeiten kommen aus `audio/align/<name>.json` („Stimmen erzeugen“ schreibt sie für alle `t2_`-Aufnahmen mit). Fehlen sie, rechnet
`tools/align_offline.py` sie ohne ElevenLabs aus dem Ton nach (`--test` misst die Genauigkeit).

## Funkels Adventskalender
Gleich nach dem Lesespiel kommt im Zauberbuch der Adventskalender: ein Lebkuchenhaus mit 24 Fenstertürchen. Die Türchen
gehen nach dem Datum des Geräts auf (1.–24. Dezember): das Türchen von heute leuchtet, verpasste dürfen nachgeholt werden,
offene noch einmal gespielt, künftige schlafen (ein kleiner Stern mit geschlossenen Augen, „Noch ein bisschen warten!“).
Außerhalb des Dezembers wartet der Kalender. Ulla sagt, welcher Tag heute ist. Ein Türchen schwingt auf, Licht fällt heraus,
die Kamera fliegt hinein – dann eine kleine Szene auf der Märchenbühne (eine Geste, ein Wort in Silbenfarben). Danach kommt
ein Andenken ins Fenster, das Sternchen auf dem Dach leuchtet heller, und alle singen das Sternchenlied. Der Adventskranz
im Giebel brennt an jedem Adventssonntag eine Kerze mehr.
Die Geschichte: Mit dem ersten Schnee fällt ein Sternchen vom Himmel und will bis Heiligabend wieder hinauf; jeden Tag
bekommt es ein Licht. Am 6. Dezember wird daraus das Märchen „Der Nikolaus und das Sternchen“ (7 Szenen, danach auch als
eigene Seite im Buch). Neue Gesten: Stiefel putzen, Loch im Sack zunähen, Schlittenfahrt mit dem Finger, Kerzen anzünden
(der Funke sitzt auf dem Finger), Eisblumen vom Fenster wischen.
Testen: Adresse mit `?advtag=5` (1–24; 0 = Ende November, 25 = nach Weihnachten) oder Elternbereich (Test-Datum,
alle Türchen freischalten, Türchen wieder schließen).

## Elternbereich
Zahnrad auf dem Startbildschirm 1,5 Sekunden gedrückt halten: Stufe, schwere Buchstaben, Schrift (GROSS / Groß-klein), Rundenlänge, Stimme.

## Spielzeit
Im Elternbereich ganz oben: 10, 15, 20 (Standard), 30 Minuten oder aus (Block `SPIELZEIT` in `index.html`). Zwei Minuten vor Schluss gähnt Ulla („Eine Sache machen wir noch!“).
Ist die Zeit um, darf die Geschichte oder der Buchstabe noch fertig werden, höchstens 5 Minuten. Fehlt nur noch die letzte Aufgabe einer Runde, kommt sie auch noch, samt neuer Einhorn-Freundin.
Dann schlafen die Einhörner, und es bleibt ein ruhiges Nachtbild. Wecken können nur Eltern: Mond gedrückt halten, Aufgabe rechnen, dann 5 oder 15 Minuten mehr oder „Fertig für heute“.
Gezählt wird nur sichtbare Spielzeit (nicht Startbildschirm und Elternbereich). Der Stand liegt getrennt vom Spielstand in `funkelsLesereise.v1.zeit`; neu öffnen ändert nichts, um 4 Uhr morgens beginnt ein neuer Tag.
Eine Nacht, die niemand beantwortet hat, bleibt auch am nächsten Tag stehen. Automatische Tests anderer Teile: dort `{"min":0}` eintragen. Eigener Test: `node tests/spielzeit.js`.

## Alle ins Bett bringen (Gute-Nacht-Ritual)
Eefjes Haus auf dem Startbild (Block `GUTENACHT` in `index.html`, ab 17 Uhr leuchten die Fenster) oder im Zauberbuch das Kapitel „Gute Nacht“ (Seite `GUTE2`, das Lesezeichen liegt dort bis zur nächsten neuen Geschichte). Sie sucht sich aus, wer als Nächstes schlafen geht: antippen, Decke hochziehen (Tippen reicht), Kuss geben,
gähnen, schlafen. Nach Boris, Socke, dem Einhorn, Janneke, Mama und Papa (zusammen) und dem Teddy kommt Eefje. Dann macht sie die Lampe aus, die Sterne kommen heraus, die Spieluhr spielt „Guten Abend, gut’ Nacht“, und das Zauberbuch klappt zu und schläft.
Falsch machen kann man nichts: Nach 5 s zeigt ein 👆, was zu tun ist, nach 24 s geht es von selbst weiter. Dauer etwa drei bis vier Minuten.
Ab 17 Uhr folgt das Nachtbild der Spielzeit, wecken können dann nur Eltern; übrige Spielzeit bleibt erhalten (`Z.gn`). Tagsüber oder ohne Spielzeit weckt sie das Buch mit der Sonne ☀️.
Läuft die Spielzeit währenddessen ab, darf sie das Ritual zu Ende bringen (höchstens 5 Minuten).
**Noch jemand soll ins Bett:** Eintrag in `GN_WER` (Platz, Zeichnung, Decke) und zwei Aufnahmen `gn_<id>` und `gn_<id>_gn`. Eigener Test: `node tests/gute-nacht.js`.

## „Ich muss mal!“
Zum Üben fürs Bescheidsagen (Block `PIPI` in `index.html`). Der Knopf 🚽 steht auf jeder Spielseite: Das Spiel bleibt genau dort stehen, das Einhorn ruft „Mama! Papa! Ich muss mal!“,
und mit dem Pfeil geht es an derselben Stelle weiter. Nur zum Spaß tippen schadet nichts.
Sticker geben nur Eltern (Stern gedrückt halten): fürs Bescheidsagen und fürs Probieren, nie fürs Ergebnis. Es wird nie etwas weggenommen oder als fehlend gezeigt.
Pipi-Wecker: Das Einhorn muss selbst mal und fragt, ob sie auch muss (alle 30, 60, 90, 120 (Standard) Minuten oder aus, Uhrzeit statt Spielzeit; frühestens nach 3 Minuten Spielen, nur in ruhigen Momenten).
Einstellungen im Elternbereich. Stand in `funkelsLesereise.v1.pipi`, „Zurücksetzen“ lässt die Sticker stehen. Automatische Tests anderer Teile: dort `{"min":0}` eintragen. Eigener Test: `node tests/bescheid-sagen.js`.

Das Anhalten macht `HALT` (ganz oben im Skript): Alle `setTimeout`, `setInterval`, `requestAnimationFrame` und `now()` laufen darüber. Was während der Pause laufen soll, nimmt `HALT.timer`.

Der Knopf darf nichts verdecken, was sie braucht (Buttons, Lesewort, Orte): In Geschichten steht er oben rechts, am Glitzerstrand neben dem Haus.
Nach jeder neuen Seite oder neuen Knöpfen prüfen: `node tests/ipad-platz.js` (auch: der Finger nimmt das Ding, auf dem er liegt).

## Für unterwegs (ohne Internet)
Im Elternbereich ganz oben auswählen, welche Geschichten auf das Gerät geladen werden (einzeln, kapitelweise oder alles). Spiele und Buch
kommen automatisch dazu. Auf dem iPad dort laden, wo auch gespielt wird: Home-Bildschirm-Symbol und Safari haben getrennte Speicher.
Nicht geladene Geschichten sind ohne Internet im Buch blass; dort spricht die Gerätestimme.

- `sw.js` hält nur die Seite selbst und zwei Listen bereit. Mit Internet kommt immer die neueste Version vom Server; die gespeicherte
  wird nur gezeigt, wenn keine Verbindung da ist oder nach 5 Sekunden noch keine Antwort kam.
- Die Aufnahmen lädt und spielt die Seite selbst (Block `OFFLINE` in `index.html`).
- Gemalte Bilder: Startbild, Orte und Buchstabenspiele stehen in `index.html` (Block `GEMAELDE`), die Hintergründe der Geschichten in `gemaelde/<set>.webp`
  (Liste `GEMALT`). `python tools/gemaelde.py ORDNER` baut beides aus den großen PNGs, danach `python tools/offline_list.py`. Fehlt ein Bild,
  bleibt die alte Zeichnung stehen. Test: `node tests/gemaelde.js`.
- Gemalte Figuren: Ehfje, Mama, Papa, Oma, Opa, Boris, Janneke, Socke, die Freunde Peppio, Niklas, Elli, Paul und Tilly und die Eule Ulla kommen aus `figuren/figuren.json` (Block `FIGUREN` am Ende von `index.html`).
  Posen und Gesichter steuern wie bisher `data-arm`, `data-mood` und die Klassen; ohne die Datei erscheinen die alten Zeichnungen. Einzelne Bilder
  tauschen: `python tools/figuren.py raus ORDNER`, ändern, `python tools/figuren.py rein ORDNER`. Test: `node tests/figuren.js`.
- `audio/offline.json` listet alle Aufnahmen mit Prüfsumme und Größe. „Stimmen erzeugen“ schreibt sie mit; wer `audio/` anders ändert, ruft
  `python tools/offline_list.py` auf. Ersetzte und neue Aufnahmen gewählter Geschichten holt das Spiel beim nächsten Start mit Internet nach.

## Stimme
Ohne Aufnahmen spricht die Gerätestimme. Im Elternbereich steht die Liste aller Aufnahmen (Dateiname + Text),
z. B. `laut_m.mp3`, `silbe_ma.mp3`, `wort_mama.mp3`; dort lassen sich die Dateien auch importieren.

## Stimmen mit ElevenLabs erzeugen (einmalig)
1. Repo → **Settings → Secrets and variables → Actions → New repository secret**:
   Name `ELEVENLABS_API_KEY`, Wert = API-Key aus ElevenLabs (Profil → API Keys).
2. Repo → **Actions → „Stimmen erzeugen“ → Run workflow**.
   Die Aktion erzeugt alle Aufnahmen aus `voice/clips.tsv` nach `audio/` und committet sie.
   Standardstimme: Carlotta (deutsch, Kinderbücher), ca. 1 000 Zeichen insgesamt.
3. Einzelne Aufnahmen neu machen: beim Start im Feld „Nur diese Aufnahmen“ z. B. `laut_t,laut_p` eintragen.

Reihenfolge beim Abspielen: auf dem Gerät importierte Aufnahme → Aufnahme aus `audio/` → Gerätestimme.
Wenn Wörter im Spiel geändert werden, muss `voice/clips.tsv` mitgeändert werden.

## Eigene Stimmen für Ehfje, Papa und Mama
In den Geschichten (`t2_…`) sprechen Ehfje, Papa und Mama mit eigener Stimme, Carlotta erzählt. Jede Aufnahme bleibt eine einzige mp3 mit ihren
Wortzeiten in `audio/align/`; das Spiel merkt davon nichts. `voice/sprecher.tsv` sagt, wer was spricht: Aufnahme, Sprecher (`E`, `P`, `M` oder
`N` = Erzählstück, das ohne Pause an einer Figur hängt und deshalb neu gesprochen wird), Anfang und Ende im Text, der Text selbst.
Neue Geschichte:
1. Aufnahmen wie gewohnt mit „Stimmen erzeugen“ machen (alles Carlotta) und committen.
2. Zeilen in `voice/sprecher.tsv` ergänzen, `python tools/figurenstimmen.py pruefen`.
3. „Stimmen erzeugen“ auf einem eigenen Branch starten, im Feld `figuren` die Geschichte (z. B. `garten`). Die Rohaufnahmen landen in
   `voice/figuren/` (Zeilen, die ineinander liefen, werden gleich noch einmal einzeln aufgenommen); dieser Branch kommt nicht nach `main`.
4. `RAW=<Ordner der Rohaufnahmen> NARRATOR_REV=<Commit aus 1> python tools/figurenstimmen.py einbauen garten` (kostet nichts), dann
   `python tools/offline_list.py`. Die Liste am Ende zeigt Schnitte ohne Pause: dort anhören oder ein `N`-Stück daraus machen.
5. Test: `node tests/figurenstimmen.js`.
Wird eine Aufnahme später neu erzeugt, spricht dort wieder nur Carlotta, bis Schritt 3 und 4 wiederholt sind.

## Silben und Laute
Silben werden nicht einzeln vorgelesen (das klang oft englisch oder seltsam), sondern als Liste
wie bei einer Lehrerin („Lies mit: Mah. Meh. Mie. Moh. Muh.“, ElevenLabs v3 mit Zeitmarken) und dann geschnitten.
Die Einzellaute werden aus diesen Aufnahmen gebaut: Vokale gehalten, M/N/L/S/W/R gedehnt, F/H verlängert, T/P/K/B/D/G kurz.
Das passiert automatisch in „Stimmen erzeugen“. Einzelne Silben/Laute neu: bei „Nur diese Aufnahmen“ z. B. `silbe_me,laut_m` eintragen –
dann wird die ganze Zeile neu aufgenommen.

„Aufnahmen prüfen“ (kostet keine Credits) lässt eine Lauterkennung hören, was in den Dateien gesprochen wird; Ergebnis im Log.
Auswahl je Silbe/Laut: `voice/auswahl.json` (`alt` = frühere Einzelaufnahme behalten).
