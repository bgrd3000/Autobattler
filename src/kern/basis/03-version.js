/* Autobattler · Version und Änderungsliste (neueste zuerst) – bei jedem Release oben ergänzen; reine Fixes erhöhen die Nummer nicht */
const VERSION = '0.26.0';
const CHANGES = [
  {
    v: '0.26.0',
    t: [
      'Jedes Volk hat ein Armeebild: als Streifen in der Volkswahl, ganz beim Aufklappen und im Heeresbuch auf der Seite Heer',
      'Neue Porträts für alle Charaktere und Helden',
      'Neuer Wanderer: Octave, das Wunderkind. Er wirkt jeden Zauber nach, den er in der Schlacht sieht, und steigt doppelt so schnell auf',
      'Befehlskette: Offiziere geben die Befehle des Generals an die Regimenter in ihrem Befehlsradius weiter, dort kommen sie schneller an. Wer allein steht, wartet auf einen Melder',
      'Fällt der General, übernimmt der ranghöchste Offizier den Befehl und plant weiter'
    ]
  },
  {
    v: '0.25.1',
    t: [
      'Neuer Reiter Magie: Aus Arkan und Element-Steinen entstehen Spruchrollen und Bannsteine. Die genaue Mischung zählt, über 11.000 sind möglich, und manche Steine verpuffen zusammen',
      'Spruchrollen und Bannsteine tragen nur Magier (Charaktere der Klasse Magier und Regimenter mit der Rolle Magier). Ein Bannstein ruft ein Elementarwesen in die Schlacht',
      'Neun neue Elementarwesen für die seltenen Steine, vom Lichthirsch bis zum Blutschwarm. Ein Bannstein ruft sie',
      'Neue Meistersprüche Spiegelheer und Ruf der Toten',
      'Die KI-Heere nutzen die Magie: Ihre Magier rufen Wesen und schreiben Sprüche',
      'Bannsteine und Spruchrollen wirken in jeder Schlacht neu',
      'Talismane werden jetzt aus Knochen geschmiedet. Kräuter ergeben nur noch Tränke, Zauber wie Kettenblitz oder Feuersturm kommen aus der Magie',
      'Stufe-2-Kombinationen brauchen einen Nebenstein, also einen Rohstoff, den das Volk sonst wenig nutzt. Welcher, zeigen der Kombinieren-Knopf, der Einheitenbaum und die Volks-Erklärung',
      'Elementarwesen: Die Rezepte passen jetzt zu den Namen. Jedes Mischwesen braucht seine beiden Elemente und einen passenden seltenen Stein (z. B. Feuerwirbel = Arkan + Feuer + Luft + Blitz)',
      'Leichte Reiterei reitet als lockerer Pulk statt in zwei langen Gliedern',
      'Feindliche Generäle tragen keine Namen fester Charaktere mehr, Gefährten als Feldherren sind erkennbar',
      'Spruchrollen und Bannsteine lassen sich im Armeelager anlegen, Magier-Charaktere haben dort ihren Zauber-Platz',
      'Einheiten, die aus Magiern kombiniert werden, behalten den Zauber-Platz',
      'Die Bildleiste sitzt unter den Reitern und reicht über die ganze Breite',
      'Magier handeln nach ihrem Spruch: Kampfmagier zaubern aus der zweiten Reihe, Heiler und Beschwörer bleiben hinter der Front',
      'Sprüche wirken je nach Güte des Arkans bis zu fünfmal in einer Schlacht',
      'Acht neue Wesen aus zwei seltenen Steinen: Einhorn, Donnervogel, Todesross, Schlundwurm, Riesenegel, Blutwyvern, Sonnensphinx und Leerenwandler',
      'Gerufene Wesen sind gut zu sehen, die Seitenleiste zählt sie nicht als Regiment',
      'Neue Strategien: Gralsritt, Letzte Ernte, Sonnenaufgang, Schilfhinterhalt und für alle Völker Arkaner Sturm',
      'Charaktere lassen sich auf der Armeeliste merken',
      'Gelbe Zahlen an den Reitern erscheinen nur, wenn dort wirklich etwas geht. Der Alchemie-Bildstreifen ist am Handy wieder zu sehen',
      'Spuren: Wagen hinterlassen Räder, Schlangen Schleifspuren, Flieger und Geister gar keine',
      'Völkerbeschreibungen überarbeitet'
    ]
  },
  {
    v: '0.25.0',
    t: [
      'Heeresbuch: Charaktere, Regimenter und das ganze Heer mit Gesinnung, Werten, Erfolgen und Statistiken',
      'Kollision der Regimenter: Reiterei bricht in feindliche Reihen ein, Fußvolk mischt sich im Nahkampf, Kanonenkugeln schlagen eine Bahn durch Regimenter',
      'Ereignisse aus der Schlacht: 22 neue Ereignisse, die sich auf den Verlauf der Schlacht, deine Steine und deine Picks beziehen',
      'Helden stehen als eigene Pixel-Figur vorne neben ihrem Regiment; Zauberwaffen leuchten und Zauberrüstungen schimmern im Element, auch an Helden',
      'Elementarwesen leichter: Arkan und zwei gleiche Grundsteine beschwören das Wesen der Stufe 2',
      'Tränke und Zauber heißen nach ihrer Gestalt (Buch, Schriftrolle, Runenstein, Trank, Gift, Krug)',
      'Grafik immer in voller Schärfe – der Schalter „Scharf · Flüssig“ entfällt',
      'Behoben: Ereignis-, Helden- und andere Fenster flackerten auf dem Handy beim Ein- und Ausblenden der Adressleiste; der Text im Heldenfenster sprang'
    ]
  },
  {
    v: '0.24.0',
    t: [
      'Pixel-Figuren für alle Völker: Jedes Regiment zeigt Einzelmodelle als feine Pixel-Sprites, mit Kampfbildern, Blickrichtung und Waffen in echter Länge',
      'Porträts neu gezeichnet: 48 × 48 mit Gesichtern, Frisuren, Bärten, Rümpfen je Statur, Waffen und Schmuck; viele Helme und Hüte je Volk, dazu 21 seltene; Ratten- und Echsenköpfe für Moorbrut und Sonnenreich',
      'Menüs in Pixelgrafik: Schiefer und Gold, Holzregale, Steintafeln, geprägte Knöpfe, Kriegsbanner als Einheitenfahne, Rollen-Symbole als Linien; Einheitenbaum, Übersicht und Lobby vor ruhigem Schiefersaal',
      'Rüsten kompakt: Truppen-Kacheln zeigen die Werte erst auf ⓘ, Armeelager mit Regal und Werte-Tafel; Alchemie mit Steinen auf dem Regal, Pfeil bei drei gleichen Steinen und Gütebalken in der Fassung; das geschmiedete Stück steht im Platz des Grundsteins',
      'Bildstreifen detailreicher: Werkstatt, Steinbruch und Markt, Elfen mit hohen Helmen und Roben, Moorbrut als Ratten, Pikeniere im Hochelfen-Lager',
      'Schlachtkarten: seltene Begebenheiten je Landschaft und detailreiche, im Boden verankerte Gebäude. Furten sind doppelt so breit und haben eine Brücke im Stil der Landschaft',
      'Trophäen: 46 Trophäen in Bronze, Silber und Gold aus besonderen Schlachten, Trophäensaal am Ende des Feldzugs, Trophäenberg in der Bestenliste',
      'Erfahrung: Der erste Stern kommt schon ab 2 EP (etwa nach der ersten Schlacht). Stufe 3: Die Güte des Element-Steins hebt die Einheit',
      'Jedes Volk kann jeden Rohstoff nutzen; Draft-Kacheln sind in der Farbe ihres Steins getönt',
      'Große Einzelmodelle: Wandelnde Festung (mit Wehrgang voller Schützen), Dampfwagen, Krähenfürst und Seuchenglocke, mit neuen Werten',
      'Balance: alle Völker über einzelne Einheiten angeglichen (KI gegen KI jetzt 38–58 % statt 20–78 %); Sturmschwadron fliegt',
      'Vor der Schlacht sprechen die Generäle, während die Schlacht berechnet wird; Schlachten laufen flüssiger',
      'Rezeptbuch, alte Gegenstände und Gerücht-Ereignisse entfernt',
      'Behoben: Regimenter blieben am Furtrand hängen; empfohlene Karten im Strategie-Fenster lagen am PC über der Seite'
    ]
  },
  {
    v: '0.23.0',
    t: [
      'Neues Volk: Das Sonnenreich – kaltblütige Echsen, die in Gliedern kämpfen. Wurfspeere vor dem Zusammenprall, frische Glieder lösen müde ab; in der Hitze schnell, in der Kälte träge',
      'Neue Einheitenbäume für alle Völker: Hochelfen und Orks neu geordnet (Orks mit Ritterstand: höchstens ein Ritter je zwei Regimenter Fußvolk), Zwerge, Barbaren, Dunkelelfen, Hain, Moorbrut und Sonnenreich geschärft; aus zwei gleichen Regimentern kann die nächste Stufe werden. Neu u. a. Schreckensbär, Baumschrate, Adler und Ritter zu Fuß',
      'Seltene Einheiten öffnen eigene Stränge bis Stufe 3 (84 neue Einheiten) und können auch beim Kombinieren entstehen',
      'Erfahrung statt Verschmelzen: Regimenter erhalten Sterne nach etwa zwei, vier und acht Schlachten. Kombinieren geht mit zwei Regimentern mit Stern. Die Erfahrung ist beim Aufstellen zu sehen',
      'Feldlimit: In jeder Schlacht dürfen bis zu 12 Regimenter aufs Feld, für dich und jeden Gegner. Leichte Reiterei bewegt sich wie eine Horde',
      'Feldzug: Feindliche Heere haben Leben und scheiden aus, gegen das letzte kämpfst du die Endschlacht. Bilanz nach jeder Schlacht, Gespräche mit Charakteren, Charakterklassen mit eigenen Aufstiegs-Merkmalen. Namhafte Charaktere tauchen seltener auf',
      'Mehr Beute in der Kartenwahl: ein verlorenes Leben, Drillmeister, seltene Einheiten, Kundschafter, Söldner und mehr. Wagnis-Felder bieten doppelte Beute gegen einen stärkeren Gegner',
      'Steine im Draft: bis zum neunten Draft höchstens Güte 3, ab dem zehnten nur Güte 4 und besser; die KI-Heere veredeln auch. Veredeln geht sofort, Schmieden und Brauen halb so lang; Alchemie mit leuchtendem Rand statt Bild',
      'Ein neuer General sagt, wen er ablöst, und übernimmt dessen Regiment; die Ausrüstung des alten bleibt im Lager',
      'Grafik: viele Einheiten mit eigener Figur, jedes Volk mit eigenem Ort in den Menüs, detailreichere Lager auf dem Schlachtfeld, Raketenwerfer schießen Raketen',
      'PC: Das Spiel nutzt die ganze Bildschirmbreite, die Karte die ganze Höhe; Kopfzeile, Schritte, Reiter und Knopfleiste stehen fest',
      'Mehr Titel für die Bestenliste',
      'Behoben: Gegenstände gingen beim Kombinieren verloren; Regimenter blieben stehen; einige Einheiten zeigten die Figur einer anderen; die Seite wurde mit der Zeit immer langsamer; dein Erzfeind war auch gegen andere Heere stärker',
      'Ein laufender Feldzug aus einer älteren Version lässt sich nicht fortsetzen – bitte einen neuen beginnen'
    ]
  },
  {
    v: '0.22.1',
    t: [
      'Kombinieren nur mit bewährten Regimentern: Ein Regiment muss eine Schlacht mitgemacht haben, bevor es kombiniert werden kann (Winkel am Regiment, beim ersten Mal erklärt ein Hinweis die Regel). Verschmelzen geht weiter jederzeit',
      'Beziehungen und Gesinnung: Charaktere werden Freunde oder Rivalen, deine Entscheidungen prägen die Gesinnung des Heeres, große Geschichten ziehen sich über mehrere Schlachten, Gespräche am Lagerfeuer. Elementar-Orte haben eigene, größere Bilder',
      'Neue Wanderer: Pierre Le Grand, Leopold Ranke, Raffax und andere, dazu Océane und Orkin „der Panzer“. Seltene Ereignisse',
      'Schlachtbericht mit Verlauf: Schlüsselmomente statt Einzeltreffer und zwei, drei Sätze, warum die Schlacht gewonnen oder verloren ging; in der Schlacht läuft ein Band mit den wichtigsten Ereignissen',
      'Jahreszeiten: alle vier Schlachten wechselt die Jahreszeit – Farben und Wetter aller Landschaften ändern sich. Neue Landschaften, natürlichere Karten, 184 Schlachtfelder mit eigenen Namen',
      'Figuren bewegen sich: Atmen, Wiegen und Stampfen im Gang, Ausholen beim Schlag. Geschosse und Zauber haben eigene Bilder, jede Rolle ein eigenes Symbol, das eigene Heer eine wählbare Farbe',
      'Porträts sind quadratisch und aus mehr Teilen gebaut',
      'Rüsten und Aufstellen: Die Steine stehen als Spalte am rechten Rand, die Knöpfe unten sind kompakt. Der Einheitenbaum hat ein eigenes Symbol; „Merken“ heißt jetzt „Auf die Armeeliste“',
      'Sprache: Namen von Einheiten, Völkern, Orten und Helden stehen im richtigen Fall („zur Burgwache“, „gegen den Welkenden Hain“), Verben passen zur Einheit („Die Axtbrüder fliehen“, „Die Burgwache flieht“). Kampfmeldungen sind ganze Sätze',
      'Behoben: Die Treue der Gefährten zählte je Entscheidung doppelt; einzigartige Einheiten hatten gerundete Lebenspunkte; beim Aufstellen lag die Fußleiste über „Alle in Reserve“',
      'Ein laufender Feldzug aus einer älteren Version lässt sich nicht fortsetzen – bitte einen neuen beginnen'
    ]
  },
  {
    v: '0.22.0',
    t: [
      'Boss-Schlachten: Im Feldzug stellen sich dir besondere Anführer mit eigenem Heer, eigener Figur und eigenem Artefakt',
      'Kräuter: 19 Zaubersprüche, jede Wirkung mit eigenem Bild',
      'Benannte Helden haben eigene Porträts; die Gefährten haben neue Rollen',
      'Schlachtfeld in hoher Auflösung. Einzelne Wesen und Geräte stehen als eine große Figur auf dem Feld, verzauberte Regimenter tragen keinen Leuchtrahmen mehr',
      'Aufstellen: schärferes Bild, die Figuren gehen beim Ziehen mit. Die Lagerlinie in der Aufstellzone ist weg; die Aufklärer der KI-Heere stehen jetzt im Vorfeld',
      'Geschmiedete Gegenstände, Kräuter und Funde haben neu zugeordnete Bilder',
      'Unter der Haube neu geordnet: Völker, neutrale Heere, Landschaften, Karten, besondere Orte, Steine und Gegenstandsgruppen sind eigene Pakete – neue Inhalte lassen sich leichter ergänzen. Am Spiel selbst ändert das nichts',
      'Aufgeräumt: Der seit Langem abgeschaltete Tross und die Gegner-Vorschau vor der Schlacht sind entfernt',
      'Ein laufender Feldzug aus einer älteren Version lässt sich nicht fortsetzen – bitte einen neuen beginnen'
    ]
  },
  {
    v: '0.20.1',
    t: [
      'Strategie wählen stellt das Heer nicht mehr um; jede Strategie zeigt ein kleines Schaubild. Mit General auf dem Feld sind alle Strategien wählbar, die Befehlsleiste steht unter der Karte',
      'Elf Völkerstrategien, nur fürs eigene Volk wählbar: Wilde Jagd, Blitzüberfall, Eisenwall, Lanzenwelle, Feuer und Pike, Unaufhaltsames Wuchern, Rattenflut – dazu als zweite Blutrausch (Barbaren), Sklavenschild (Dunkelelfen), Grollschwur (Zwerge) und Tercio (Hochelfen). Die KI nutzt sie, wenn sie passen. Strategien nennen keine echten Schlachten mehr',
      'Nach der Schlacht zeigt der Bericht oben den Kasten „Gewonnen“ mit Beute, Steinen, Gegenständen und neuen Charakteren. Sprechblasen erscheinen direkt an der Einheit und stehen kürzer',
      'Schmiede: Gegenstände heißen nach Form und Güte des Werkstoffs (keine „Feldsteinharnische“ mehr) und haben je Güte ein eigenes Bild. Verbinden geht nur noch mit Werkstoff und mindestens einem Element-Stein; Ausrüstung aus reinen Werkstoff-Rezepten entfällt',
      'Funde im Feldzug sind jetzt geschmiedete Gegenstände nach ihrer Güte und haben alle ein Bild. Die Artefakte der Helden, Gefährten und Orte sind doppelt so stark, jedes Helden-Artefakt gibt dem Regiment eine eigene Fähigkeit',
      'Lager: feste 20 LP und fester Angriff, Heiler heilen es nicht mehr, Lager-Ausbauten sind entfernt',
      'Sturmangriff schwächer: Die Zuschläge von Reiterei, Ansturm und Keil addieren sich (höchstens +120 %) statt sich zu vervielfachen; ein Durchbruch löst keine Kette mehr aus',
      'Schützen ohne Munition gehen in den Nahkampf; Geschütze und reine Fernkämpfer bleiben stehen',
      'Moorbrut: drei neue Endstufen (Fieberboten, Speikröte, Netzreiter), die Moorhydra als Koloss mit fünf nachwachsenden Köpfen, der Krötenthron ruft Rattenfluten',
      'Welkender Hain: fünf Baumwesen (Knorrlinge, Wandelnde Eiche, Eichenwacht, Hainhüter, Der Uralte); beim Aufstellen pflanzt du Haine selbst, stehendes Totholz wird nach der Schlacht zu Moder für weitere Haine. Die neuen Einheiten beider Völker haben eigene Figuren',
      'Balance: Welkender Hain und Moorbrut schwächer, Zwerge, Orks, Dunkelelfen und Barbaren halten länger – im KI-gegen-KI-Test liegen die Völker jetzt zwischen 43 und 61 % statt 32 und 87 %',
      'Aufgeräumt: Knopf „Gegner im Nebel“ und die Anwerbe-Liste im Armeelager sind weg; Charaktere wirbst du unter „Jetzt möglich“ an',
      'Behoben: Eigene Figuren blieben auf manchen Handys nach dem Wechsel in eine andere App unsichtbar, bis die Seite neu geladen wurde – sie werden jetzt bei der Rückkehr neu gemalt. Beim Aufstellen lag die Leiste mit „Strategie“ bzw. „General aufstellen“ unter „Zurück · Kampf starten“ – sie klebt jetzt darüber'
    ]
  },
  {
    v: '0.20.0',
    t: [
      'Schlacht flüssiger: Der Nebel wird als Zeichenfläche gemalt statt je Bild neu gerastert, Schritte laufen nicht mehr gebündelt im selben Bild auf, Gelände wird nur noch im Ausschnitt neu gemalt',
      'Grafik-Schalter „Scharf · Flüssig“ in den Spieloptionen und im Menü: Das Spiel senkt die Auflösung nicht mehr von selbst – du entscheidest',
      'Feedback-Knopf: Über die Marke ✎ am rechten Rand kannst du jederzeit einen Fehler oder eine Idee schicken; der Stand deines Feldzugs wird mitgeschickt',
      'Rüsten → Truppen: „Jetzt möglich“ ist nach Rollen gegliedert, je Rolle ein Ausklapp-Abschnitt mit der Zahl der Möglichkeiten. Draft-Kacheln sind gleich groß',
      'Lesezeichen klarer: Überblick als Karten mit Fortschritt und „als Nächstes“, goldene Bau-Kacheln auf dem Weg, gezeichnetes Band statt Emoji, Zähler für mehrere Einheiten einer Sorte',
      'Schmiede: Einfache Steine geben weniger, gute und seltene Steine deutlich mehr. Gütebalken zeigt Güte, Seltenheit, was mit deinen Steinen noch geht, und die Artefakt-Chance. Schmiede und Alchemie im Stil deines Volkes',
      'Stimmen im Lager: Regimenter und Anführer sagen etwas, wenn du sie aufstellst, ausrüstest oder einen Charakter zuweist. Die feindlichen Generäle reden abwechslungsreicher – auch Banditen, Raubritter und Monster melden sich',
      'Neutrale Heere im Bild: Wappen, Fahnen und Lager; Anführer mit Porträt; Wölfe, Bären, Säbelzahnkatzen, Trolle und Riesen mit eigenen Figuren',
      'Fällt ein Lager, jagen die Gegner die überlebenden Regimenter, statt ziellos vorzurücken',
      'Verluste fallen aus dem letzten Glied – die Front bleibt geschlossen',
      'Behoben: Fähigkeiten seltener Steine in einem geschmiedeten Talisman gingen verloren; Figuren wurden nach einem Ruckeln unscharf; Bau-Kacheln trugen zwei Lesezeichen'
    ]
  },
  {
    v: '0.19.2',
    t: [
      'Zwei neue Völker: Welkender Hain und Moorbrut – mit eigenen Einheiten, Charakteren, Ereignissen und einer Erklärung im Spiel. Stufe 3 braucht bei ihnen einen Grundstein',
      'Neutrale Heere: Banditen, Renegaten, Raubritter und Monster halten ab Schlacht 3 manchmal ein Feld der Kartenwahl oder überfallen dich in Ereignissen – mit eigenen Figuren und doppelter Beute',
      'Beute je Schlachtfeld: Die Kartenwahl zeigt, was ein Sieg einbringt – Rohstoffe, Grundsteine, Gegenstände, auf großen Feldern manchmal ein seltener Stein. Auch die KI-Heere machen Beute',
      'Charaktere sammeln Erfahrung, steigen im Rang (I–IV) und wählen bei jedem Aufstieg eines von drei Merkmalen; jedes Volk hat eigene Merkmale. Das Lager-Bild wächst mit dem Heer',
      'Das Spiel reagiert auf dich: Ereignisse zeigen in einem zweiten Fenster ihre Folgen und wirken spürbar (Wetter, Gelände, fehlende Gegner, Söldner, Kartenwahl) statt mit ±1; der feindliche General hält eine Rede; Taten, Schande, Ruf, Blutfehde, späte Folgen, Chronik des Feldzugs, Rufe in der Schlacht',
      'Die acht Gefährten Malte, René, Mathis, Philipp, Kevin, Silvia, Marcus und Frederick treten als Helden, in Ereignissen und als feindliche Generäle auf',
      'Besondere Schlachtfelder sind echte Entdeckungen: seltener (8 % statt 35 %), dafür 20 neue Orte. Das Wetter passt zur Landschaft, das Heer bleibt länger in einer Landschaft',
      'Mehrspieler: Ereignisse (nach dem Draft), Rede des Generals, Ruhm, Aufträge, Taten, Ruf, Blutfehde und Chronik laufen jetzt auch online; gegen Menschen wirken Wahlen nur aufs eigene Heer',
      'Rüsten neu geordnet: Reiter Truppen · Alchemie · Armeelager. Das Armeelager zeigt das ganze Heer in Kacheln mit Ausrüstung und Charakteren; Charaktere werden in der Bau-Liste angeworben; Entlassen im Armeelager gibt die Gegenstände zurück. Güte ist überall deutlicher zu sehen',
      'Aufstellen: Bei seitlichen Schlachten wird die Karte nicht mehr gedreht, die Regimenter stehen links daneben. Die Schritt-Leiste liegt nicht mehr über der Karte. Feldzeichen und Anzahl stehen über dem Regiment',
      'Geheimrezepte der Schmiede: 40 bestimmte Mischungen ergeben manchmal ein einmaliges Artefakt; Gerüchte dazu in Ereignissen, Gefundenes im Rezeptbuch. Steine der Güte 3 und höher sind am Anfang selten',
      'Seltene Einheiten entstehen erst ab Güte 7 der gebauten Einheit und lassen sich wie ihre Grundeinheiten zu geheimen Abarten kombinieren',
      'Figuren: Rolle an der Silhouette, sichtbare Stufe, deutlicheres Volk; alle seltenen Einheiten mit eigener Figur, der Greif als Löwenleib mit Schwingen. Charakter-Porträts kräftiger und strenger',
      'Bewegung: Reiterei rückt langsam vor und stürmt im richtigen Moment, der Sturmangriff wächst mit dem Anlauf (voll ab 32 Schritt). Regimenter weichen rückwärts statt kehrtzumachen, warten statt zurückzulaufen, flackern im Nahkampf nicht mehr. Umformen kostet Zeit; Horden bilden keine Marschkolonne; Karrees drehen nur im Nahkampf',
      'Flieger ziehen über Bodentruppen hinweg und stürzen sich auf Schützen und Geschütze. Fällt das Lager, endet die Schlacht nicht mehr – das Heer verliert 30 Moral',
      'Sichtkegel gleiten zwischen den Schlachtschritten, statt zu springen',
      'KI im Endlos-Feldzug: baut klüger, ab Schlacht 8 steigt ihr Druck (mehr LP, Angriff, Mut)',
      'Behoben: Hänger im Mehrspieler nach der Schlacht, abstürzende Bilder geschmiedeter Artefakte, unsichtbare Auswahl nach dem Verschmelzen, Ereignisse mit Rollen-Auslöser kamen nie, Totholz und Fäulnisflut'
    ]
  },
  {
    v: '0.19.1',
    t: [
      'Nur noch Endlos: Die feste Zahl an Schlachten entfällt, auch im Mehrspieler. In den Spieloptionen wählst du 1, 3 oder 5 Leben; der Feldzug endet, wenn sie verbraucht sind. Im Mehrspieler verlässt ein Heer ohne Leben den Feldzug',
      'Bestenliste: eine einzige Liste – der Score wird durch die Zahl der Leben geteilt, die Lebenszahl steht am Eintrag',
      'Kartenwahl nach Landschaften: Das nächste Schlachtfeld liegt in derselben oder einer benachbarten Landschaft (kein Sprung von Eis in die Wüste); die Landschaft steht auf jeder Karte der Wahl',
      'Feldzug mit Gedächtnis: Regimenter sammeln Ruhm (Veteranen bekommen Namen) und tragen Narben davon; ein Erzfeind mit Namen kehrt stärker zurück; drei Teile einer Schatzkarte führen zum Drachenhort; Artefakte bilden Sätze; dazu fünf Ereignis-Ketten und Heldenaufträge',
      'Drehen: Regimenter schwenken träge – je nach Disziplin –, auf der Stelle noch langsamer. Eine Wende um 90° oder 180° geht schnell; bei 90° wird die Flanke zur Front (Kolonne), das geht nur im Stand oder im Nahkampf gegen einen Gegner an der Seite',
      'Artillerie sieht mindestens so weit, wie sie schießt',
      'Belagerungswaffen und Streitwagen hinterlassen dezentere Radspuren; der Schein verzauberter Waffen an den Figuren ist kräftiger',
      'Bauen: In den Reitern Truppen und Charaktere schwebt über der unteren Knopfleiste eine schmale Leiste mit dem Lager – Bild, Kürzel und Anzahl je Stapel, nach Güte geordnet'
    ]
  },
  {
    v: '0.19.0',
    t: [
      'Endlosmodus: In den Spieloptionen gibt es bei den Schlachten jetzt „∞ Endlos“ – keine feste Länge, der Feldzug endet mit deiner dritten Niederlage (Leben stehen in der Kopfzeile); ab Schlacht 9 große Felder; eigene Bestenliste „∞“',
      'Jede Einheit hat eine feste Rolle – nach ihrem Namen, nicht nach den Einheiten, aus denen sie entstanden ist. Die Rolle steht oben auf der Einheitenkarte, in den Regeln gibt es den Abschnitt „Rollen“ mit allen 13 Aufträgen',
      'Reiterei, Linie, Horden und Flieger mit Fernwaffe feuern im Anmarsch und gehen dann in den Nahkampf, statt hinten zu stehen (z. B. Kürassiere, Sturmschwadron, Donnerreiter). Ein Karree schießt aus der Stellung und weicht nicht',
      'Kämpfer mit Heilung (Hammermönche, Pilgerzug, Glaubenssturm, Gorgonengarde, Wandelnde Festung, Silberwacht) kämpfen in der Front und heilen nebenbei',
      '26 neue Namen: Dunkelelfen ohne griechische, Zwerge ohne chinesische Namen (z. B. Schwarze Garde, Hexenreiterinnen, Steinkrieger, Greifenreiter, Orgelgeschütz); dazu Onager, Nachtjägerinnen, Mondreiterinnen, Schattenschar, Sklavenschar, Arkebusiere, Büchsenmeister',
      'Sirenen entfallen. Questritter reiten, der Bestienkönig ist ein Ungeheuer. Steppenreiter sind schwere Reiterei, Sklavenschar eine Horde, Büchsenmeister und Königsdonner Musketiere, Burggarde Speerträger',
      'Elf neue Einheiten: Speerträger, Speerhorde, Minotauren, Schattenlanzen, Kriegslöwen, Hellebardenwache, Hellebardengarde, Axtwerfer, Stollenwache, Kriegskeiler, Burgwache – jedes Volk hat Speere auf Stufe 1 und 2',
      'Fußvolk hält die Front: Linie, schweres Fußvolk, Speere und Horden schwenken nicht mehr einzeln auf schräge Ziele, sondern rücken ausgerichtet vor und ziehen seitwärts nach. Stehende Regimenter richten sich wieder zum Feind aus',
      'Die KI stellt immer als Schlachtreihe auf: Fußvolk vorn, Reiterei an den Flügeln, Schützen dahinter. Ihre Strategie zeigt sich im Vorgehen',
      'Die Schlachtreihe beim Aufstellen stellt Reiterei an die Flügel statt zwischen das Fußvolk; überstehende Flügel umfassen erst, wenn der Gegner gebunden ist',
      'Gegenstände wachsen mit dem Regiment: Angriff und LP von Waffe, Rüstung und Banner zählen jetzt in Prozent statt als feste Punkte – sie verpuffen bei großen und verschmolzenen Regimentern nicht mehr. Die Güte zählt stärker; volle gewöhnliche Ausrüstung ist etwa +40 % LP wert, legendäre etwa einen Stern',
      'Füttern entfällt: Rohstoffe werden nur noch zum Bauen, Veredeln und für Ausrüstung gebraucht. Einheiten aus laufenden Feldzügen behalten ihre gefütterten Boni',
      'Die Linie rückt gemeinsam vor: Marschiert die Linie, gehen auch Regimenter mit Haltebefehl mit (außer bei Fester Stellung und Schiefer Schlachtordnung)',
      'Fußvolk der Linie bildet keine Marschkolonne mehr, nur weil ein Nachbar im Weg steht; in der Schlachtreihe stehen die Blöcke mit etwas mehr Abstand',
      'Volksstein-Rest entfernt: Die Werte stehen fest in den Einheiten. Der frühere +1 Angriff wächst jetzt mit den Sternen. Mondjägerinnen heißen jetzt Rabenschützinnen',
      'Über 40 neue Bilder für Gegenstände (Waffen, Artefakte, Tränke und Schriftrollen)',
      'Benannte Helden: 19 Helden (drei je Volk und vier Wanderer) mit eigener Fähigkeit und Artefakt, jeder höchstens einmal je Feldzug – zu finden im Draft, beim Anwerben und nach einem Sieg',
      'Besondere Schlachtfelder in der Kartenwahl: Wartender Held, Schwert im Stein, Krone in der Gruft, Horn im Hügelgrab, Sternenkrater – der Ort leuchtet in der Feldmitte, der Sieger bekommt ihn',
      'Neue Schmiede in der Alchemie: ein Werkstoff (Kristall, Stein, Silber, Arkan, Kräuter) bestimmt, ob Waffe, Rüstung, Banner, Talisman oder Trank entsteht, und seine Güte, wie viele Element-Steine hineinpassen (bis 5)',
      'Feuer, Wasser, Erde, Luft und Dunkelheit geben Werte, seltene Steine Fähigkeiten in fünf Stufen; Güte 6 bringt eine Sonderfähigkeit. Ein Element-Stein ist jetzt so viel wert wie ein Stein für Einheiten. Ab Gesamtgüte 8 kann ein benanntes Artefakt entstehen',
      'Neue Fähigkeiten: Lichtschild (Licht), Tiefendruck (Tiefe), Leerenschlund (Leere); Blitzkette, Grauen, Echo und Lebensraub stärker. Die KI-Heere schmieden selbst',
      'Element-Steine allein ergeben nichts mehr – nur mit Werkstoff in der Schmiede. Elementarwesen und Elementar-Charaktere entstehen nur noch als Artefakt der Schmiede (zur Hälfte, wenn zwei oder drei Steine zu ihrem Rezept passen). Luft gibt zusätzlich +20 % Tempo, Arkan auf Güte 6 doppelte Aura, Kräuter auf Güte 6 einen doppelt starken Trank',
      'Die KI-Heere schmieden größer: Werkstoffe bleiben für die Schmiede, sie wartet früh, bis alle Plätze gefüllt werden können, veredelt nur bei Überschuss und schmiedet Talismane und Tränke für ihre Charaktere',
      'Geschmiedete Gegenstände stärker (Messung gegen Sterne): Feuer +35 % Angriff, Erde +2,6 Rüstung, Luft +1,7 Initiative und +24 % Tempo, Dunkelheit +4 Standhaftigkeit und +10 % Angriff je Stein; Lichtschild, Blitzkette, Hetzjagd, Grauen, Tiefendruck, Leerenschlund, Echo und Lebensraub auf allen Stufen stärker',
      'Geschmiedete Gegenstände haben eigene Bilder: nach Form, stärkstem Stein und Güte des Werkstoffs (210 Pixelbilder), die Steine als kleine Edelsteine darunter, Schein ab Gesamtgüte 15 und Funkelstern bei Artefakten',
      'Grauen schwächt jetzt auch: Getroffene machen 4 s lang 12–28 % weniger Schaden. Tiefendruck verursacht Druckschaden bei Gegnern im Umkreis. Dunkelheit gibt Standhaftigkeit, Angriff und LP',
      'Rohstoffe kommen im Draft nach Bedarf: Eisen, Holz und Leder häufiger, Stein, Kräuter, Arkan und Kristall seltener. Jeder Rohstoff kann edel (Güte 4–6) kommen, Element-Steine auch veredelt (Güte 2–3)',
      'Jedes Volk kann jeden Rohstoff verbauen: Geisterrufer, Geisterbeschwörer und Totenbeschwörer entstehen jetzt aus Arkan + Kristall. Die KI-Heere wählen im Draft gezielter',
      'Charaktere kommen voll ausgebildet (Werte der früheren Stufe 3); Stufen und Befördern entfallen. Jedes Rezept hat zwei Steine, einer davon ein seltenerer; die Güte der Steine stärkt den Charakter um 10 % je Punkt',
      'Stehende Regimenter wenden sich wieder dem Feind zu, statt nach einem Rückmarsch mit dem Rücken zu ihm zu stehen',
      'Bestenliste größer und übersichtlicher: die besten Drei mit Rahmen in Gold, Silber und Bronze; dazu Statistik mit Ø Score, Siegquote, bester Schlacht und einem Vergleich der Völker',
      'Die Menüs leben: Auf dem Startbildschirm steht eine Burg in der Dämmerung – Banner weht, Fackeln flackern, Raben ziehen vorbei, eine Wache geht die Mauer ab, ein Reiter kommt zum Tor. Die Übersicht liegt in einem Burgsaal mit Wandfackeln; auf den Fenstern brennen Kerzen, und manchmal landet ein Rabe',
      'Jeder Reiter des Bauens hat seinen Ort: Musterplatz, Halle, Schmiede, Rüstkammer – als kleines lebendiges Bild unter den Reitern. In der Schmiede liegen die Fassungen auf einem Glutbett und glühen, wenn Steine darin liegen',
      'Ein besonderes Schlachtfeld ist golden umrahmt – in der Kartenwahl, auf der Karten-Tafel und am Spielfeld',
      'Aufstellen mit Überblick: Unter der Karte steht die Heerliste mit allen Regimentern nach Rolle. Antippen, auf die Karte tippen – die Einheit rückt an die nächste passende Stelle, das nächste Regiment ist gleich gewählt. Aufeinander gezogen tauschen zwei die Plätze; ist das Feld voll, wechselt die Reserve ein',
      'Zoomen beim Aufstellen: zwei Finger, Mausrad oder die Knöpfe + − ⟲ in der Karte',
      'Alle Charaktere haben eigene Pixel-Bilder. Die fünf besonderen Schlachtfelder haben eigene Karten mit eigener Stimmung',
      'Verzauberte Regimenter leuchten: Der Schein geht von den einzelnen Figuren aus',
      'Schneller zum Aufstellen: Der Wechsel zwischen den Reitern malt das Gelände nicht mehr jedes Mal neu. Bei der Kartenwahl ist die gewählte Karte sofort markiert',
      'Regimenter drehen sich am Ufer nicht mehr in den Fluss',
      'Schmiede: Der erste Stein bestimmt die Fassung. Ein Werkstoff sitzt groß darin und öffnet sichtbar so viele Plätze für Element-Steine, wie seine Güte hergibt; liegt zuerst ein Element-Stein darin, passen nur noch Element-Steine',
      'Nach einem besonderen Schlachtfeld hängt die Kartenwahl nicht mehr, und dessen Stimmung bleibt nicht in der nächsten Schlacht liegen. Die Moral wird als ganze Zahl angezeigt',
      'Schneller: Die Schlacht beginnt nach dem Tipp auf „Schlacht“ deutlich früher (das Kartenbild wird weiterverwendet, die Schlachten der anderen Heere werden vorab gerechnet), und der einzelne Schritt in der Schlacht kostet weniger',
      'Behoben: In der Seitenleiste der Schlacht stand bei geschmiedeten Gegenständen „undefined“ statt der Wirkung',
      'Neu: Ereignisse zwischen den Schlachten – 82 Karten mit einer Wahl, viele ausgelöst durch Schlachtfeld, Heer, angelegte Gegenstände oder Steine im Lager. Die Wirkung gilt für die nächste Schlacht',
      'Reiterei braucht jetzt 16 Schritt Anlauf für einen Sturmangriff (vorher 8); Fußvolk mit Ansturm weiter 8',
      'Regimenter marschieren nicht mehr mit dem Rand ins Wasser; Furten bleiben frei',
      'Auf großen Schlachtfeldern sitzen Sichtkegel, Nebel, Aufstellzonen und Planpfeile wieder an den richtigen Stellen',
      'Verzauberte Waffen leuchten an jeder einzelnen Figur, und im Umkreis eines Talismans stehen die Figuren auf einem Lichtfleck',
      'Bauen aufgeräumt: seltene Steine nur noch mit goldenem Rand beim Kauf, kein Rohstoff-Raster mehr, im Reiter Truppen keine Armee-Leiste; beim Verschmelzen und Kombinieren stehen die neuen Werte groß da',
      'Alchemie-Reiter mit Werkstatt-Bild: Schmiede, Braustube oder Schleifbank um die Fassung; Tränke werden gebraut',
      '„Schiefer & Gold“ ist jetzt die einzige Oberfläche; der Umschalter auf dem Startbildschirm entfällt',
      'Figuren nach Völkern: Zwerge klein und breit mit mächtigen Bärten, Orks groß mit Topfhelm und Wappenrock, Dunkelelfen schlank mit Kapuze, Dornen-Schultern und gebogenen Klingen, Hochelfen mit Federhut und Degen, Barbaren mit Fellumhang, Zöpfen und Hörnerhelm',
      'Eigene Figuren für Minotauren, Kriegslöwen und gepanzerte Kriegskeiler; Hellebardiere tragen Hellebarden, Axtwerfer Wurfäxte; Greifenreiter reiten echte Greife, so groß wie Pegasi',
      'Große Karten: Im letzten Drittel des Feldzugs wird auf doppelter Fläche gekämpft, mit sechs eigenen Karten – auch im Mehrspieler',
      'Gelände neu gezeichnet: Bäume je Landschaft mit Schatten und Unterholz, Hügel mit Licht und Schatten, Felsen und Büsche; acht neue Karten (offene Felder, Waldgürtel, Hügelkette), neue Landschaften Steppe und Blütenwiese',
      '27 Fundstücke zum Entdecken auf den Karten, je nach Landschaft; neue weiße Haufenwolken mit Schatten nach Wetter',
      'Gegenstände: Ihre Fähigkeiten wirken deutlich stärker und addieren sich zu angeborenen Fähigkeiten, statt sie zu ersetzen. Talismane sind selten geworden – ein einzelnes Arkan mit Element-Steinen verzaubert jetzt Waffe, Rüstung oder Banner',
      'Seltene Einheit gebaut? Jetzt gratuliert ein eigenes Fenster: großes Bild, Name, Rolle, Werte und die besondere Fähigkeit – nicht mehr nur eine Zeile Text',
      'Beim Bauen sieht man sofort, was man bekommt: Jede Bau- und Kombi-Option zeigt die Rolle der Einheit als Marke (Schützen, Speere, Schwere Reiterei …) und ihre Werte als Kästchen – Mann, LP, Angriff, Rüstung, Tempo und Reichweite. Im Einheitenbaum steht die Rolle ohne das Wort „Rolle“',
      'Oberfläche durchgesehen: Schrift passt jetzt in alle Knöpfe – Schritte und Reiter zeigen ihre Wörter ganz, lange Namen brechen um statt abgeschnitten zu werden (Draft-Karten, „Jetzt möglich“, Reserve-Marken, Einheitenbaum, Schlachtliste), Ergebnis-Tabelle und Menü-Knöpfe am Handy entzerrt'
    ]
  },
  {
    v: '0.18.0',
    t: [
      'Seltene Einheiten: Baust du eine Einheit aus Steinen höherer Güte, entsteht mit 5 % je Gütepunkt (höchstens 30 %) statt ihrer eine seltene Einheit deines Volkes – 30 neue, sechs je Volk, in vier Arten: eigene Fähigkeit (z. B. Blutschwur-Berserker, Gralsritter), ein besserer Wert (Eichenschildwall, Kaiserliche Tonarmee), ein zusätzlicher Artefakt-Platz (Totemträger, Spartiaten) oder eine ganz neue Truppengattung für das Volk (Adlerreiter, Wyvernritter, Feuerkatapult). Jede höchstens einmal je Heer, violetter Rahmen mit Funkelstern',
      'Veredeln neu (Reiter „Alchemie“): Drei gleiche Steine – gleiche Sorte, gleiche Güte – werden zu einem Stein eine Güte besser. Alle Rohstoffe bis Güte 6, Element-Steine bis Güte 3 mit eigenen Namen (Feuer → Glutstein → Flammenherz); veredelte Element-Steine machen Alchemie-Ergebnisse stärker. Ersetzt das frühere Veredeln im Bauen-Reiter',
      'Alle Rohstoffe haben Namen bis Güte 6: Erz (Damaszener, Meteoreisen, Götterstahl), Holz (Eisenholz, Mondholz, Weltenesche), Leder, Pferde, Faser, Pulver und Knochen',
      'Neue Fähigkeit „Kritischer Treffer“ (Nah- und Fernkampf): Chance auf doppelten Schaden, große gelbe Schadenszahl mit „!“ und „kritisch“ im Kampflog. Krit 20 % statt ihrer bisherigen Fähigkeit haben Hetzreiter, Klingentänzer, Pavesenschützen, Hauer und Silberklingen; Sonnenschwert (+1 Angriff, Krit 20 %), Diamantklingen (+2, Krit 20 %) und die Mithril-/Adamant-/Orichalkumklingen (+3 Angriff, +2 Initiative, Krit 15 %) tauschen Angriff gegen Krit',
      'Alchemie: Jedes Ergebnis hat einen eigenen Namen – Ausrüstung ohne Rezept heißt nach Rohstoff und Menge (Kristallklingen, Kristallschwerter, Kristallsensen), die Element-Steine geben Beiwort und Beinamen („Glühende Kristallklingen der Gezeiten“). Dazu eine Seltenheit nach Güte – Gewöhnlich, Ungewöhnlich, Selten, Episch, Legendär – als farbiger Rand und Schild neben dem Namen; sie zeigt nur die Stärke an',
      'Höchste Seltenheit ist jetzt rot statt gelb – bei Rohstoffen (Güte 6) und Gegenständen (Legendär)',
      'Spieloptionen vor dem Einzelspiel: Name deines Heeres (steht in der Rangliste und am Ende in der Bestenliste), 2–8 Heere, 4–12 Schlachten, Völker im Spiel und für jedes KI-Heer ein festes Volk oder Zufall – ein Volk darf mehrfach antreten, auch dein eigenes; später änderbar über ⚙ in der Volkswahl',
      '18 neue Namen für KI-Heere (jetzt 25), z. B. Eiserne Wacht, Rabenschar, Bund von Hallstein, Sturmfalken, Söhne des Winters',
      'Startseite flackert nicht mehr: Die Seite zeigt sich erst, wenn Oberfläche, Startbildschirm und Titelschrift fertig geladen sind',
      'Draft: Rohstoff-Symbole deutlich größer, alle Karten gleich groß – mehr als vier Einheiten stehen als „+n weitere“ unter „ⓘ mehr“',
      'Schlachtlinien: Fußvolk marschiert geradeaus in seiner Spur und schwenkt erst kurz vor dem Feind ein, dann Block auf Block gegen den Gegner auf seiner Höhe; Nachzügler holen auf',
      'Befehlskette: Regimenter mit Unteroffizier (jeder Charakter, fest eingebaut bei schwerem Fußvolk und der Fahnenkompanie) geben die Aura des Generals an ihre Nachbarn weiter, wenn sie dicht beim General oder einem anderen Glied stehen',
      'Jeder Gegenstand hat jetzt ein eigenes Bild: Waffen, Rüstungen, Banner, Talismane, Artefakte, Tränke und Rollen. Neue Bilder auch für alle Rohstoffe (je Güte 1–6) und Element-Steine (auch veredelt). Bildnachweis in den Regeln unter „Bilder und Dank“',
      'Alle 25 Elementarwesen auf dem Schlachtfeld neu und feiner gezeichnet (Schuppen, Krallen, Federn, Hautflügel, Glutrisse), jedes mit zwei Bewegungsbildern',
      'Reiterei in echten Größen: größere Pferde, Keiler und Gespanne, tiefere Reihen; Pegasi pferdegroß mit langen Schwingen; Schatten folgen dem Umriss statt runder Flecken; dünnere Konturen bei Reiterei und Geschützen',
      'Durchbruch neu: Vernichtet ein Regiment mit Durchbruch im Nahkampf ein feindliches Regiment, ist es 6 Sekunden lang 30 % schneller und seine nächsten drei Nahkampfangriffe treffen ×1,5 – bei jeder Vernichtung, nicht mehr nur einmal je Schlacht (vorher: einmal ein sofortiger Zusatzschlag)',
      'Behoben: Die Plan-Auswertung im Ergebnis zählt jetzt jedes Regiment, das einen Befehl bekam – vorher fielen die heraus, deren Ziel schon vernichtet war',
      'Behoben: Initiative wirkt jetzt in jeder Stufe – vorher rundete die Schlacht die Pause zwischen zwei Schlägen auf halbe Sekunden auf, sodass Initiative 6, 7 und 8 gleich schnell waren (ebenso 3–5 und 1–2)',
      'Behoben: In Steinsymbolen waren Teile der Nachbarbilder zu sehen',
      'Behoben: Gegenstände mit Symbolen aus dem Einheiten-Satz (Axt, Stern, Lanze) zeigten kein Symbol'
    ]
  },
  {
    v: '0.17.0',
    t: [
      'Neuer Startbildschirm: Titel und Hauptmenü auf einer Seite über einem gezeichneten Heerlager in der Abenddämmerung – Burg, Lagerfeuer, Nebel, aufsteigende Funken und die wehenden Banner der fünf Völker; Fortsetzen, Einzelspiel, Tutorial, Mehrspieler und Bestenliste direkt erreichbar. Behoben: Der Tutorial-Knopf fehlte auf dem Startbildschirm',
      'Beschwörungen neu gestaltet: Jedes der 25 Elementarwesen ist auf dem Feld eine eigene Figur von oben (Salamander mit Flammenkamm, Phönix mit Feuerschweif, Seeschlange in Windungen, Waldhüter als Baumkrone, Lavagolem mit glühenden Adern, Schattendrache mit Fledermausflügeln …) mit Bewegung (Beine, Flügelschlag, Wabern, Drehen), einem Hauch seines Elements und Teilchen – Funken, Tropfen, Windschlieren, Blitze, Staub, Blätter, Rauch und Nebel',
      'Charaktere tragen Namen ihres Volkes: Barbaren (Sippenführer, Geisterschamane, Blutrecke, Bestienmeister, Kriegshäuptling), Dunkelelfen (Schattenwächterin, Hexenzauberin, Klingenschwester, Blutseherin, Schattenfürstin), Zwerge (Schildwart, Donnermeister, Maschinenmeister, Eisenbrecher, Thain), Ork-Ritter (Eisenvogt, Bannerork, Keilermeister, Schwarzritter, Hauerfürst) und Hochelfen (Pikenmeisterin, Sonnenbüchsner, Klingentänzerin, Lichtmagierin, Hochprinz)',
      'Elementarwesen haben in den Menüs (Alchemie, Rezeptbaum, Listen, Infokästen) ein eigenes Bild auf neutralem Grund; auf dem Schlachtfeld bleiben die gezeichneten Figuren',
      'Feldhauptmann: Jedes Heer hat von Anfang an einen kostenlosen, einfachen General (Bandenführer, Strategin, Kommandant, Hauerhauptmann, Hauptmann) – er führt und erlaubt Strategien, gibt aber keine Werte, hat keine Ausrüstungsplätze und wird nicht befördert. Ein angeworbener General löst ihn ab. Die KI-Heere führen genauso, statt erst ab der dritten Schlacht einen geschenkten General zu bekommen',
      'Magie auf einen Blick: Der Leuchtrahmen steht nur noch für Verzauberungen (Farbe und Bewegung = Element: Feuer flackert, Wasser wogt, Luft weht, Erde steht, Dunkelheit glimmt nach innen). Banner zeigen sich als leuchtendes Bannertuch, Ausrüstung als leuchtende Zeichen am Feldzeichen (Gegenstand, Waffen, Rüstungen)',
      'Aufstellen ohne Scrollen: Die Reserve steht als Reihe kleiner Marken direkt über der Karte – antippen oder ziehen; die ausführlichen Karten bleiben darunter',
      'Behoben: Ein Regiment der letzten Schlacht konnte als leuchtender Rahmen auf dem Feld stehen bleiben',
      'Test-Build: zwei weitere Oberflächen zum Vergleich, umschaltbar auf dem Startbildschirm – „Schiefer & Gold“ (dunkler Schiefer, Gold für Hauptaktionen und Seltenes, Rot für den Kampf) und „Blaustein“; Grafiken von Canvas Coven (CC BY 4.0). Das Release bleibt vorerst bei der bisherigen',
      'Lager gehören zur Landschaft: fester Platz je Karte und Seite (hinten, auf offenem Boden, gern an Wald, Dorf oder Hügel angelehnt) – nicht mehr versetzbar; ins Gelände gemalt mit zertrampeltem Boden, Wegen zum Schlachtfeld und zum Tross, Pfahlzaun, Feuerstelle, Holzstapel, Fässern, Kisten und Heu',
      'Schlachtbericht mit Gegenständen: wer trug was und was hat es gebracht – Tränke und Rollen gemessen (wann eingesetzt, LP geheilt, Schaden), Waffe (Zusatzschaden), Rüstung (abgewehrter Schaden), Lebensraub und Dornen geschätzt (≈)',
      'Neue Spieloberfläche im Pixel-Stil: Tafeln aus dunklem Stein mit ausgefranstem Rand, Fenster mit grüner Titelleiste (rot bei Niederlage) und Schließen-Kästchen, Knöpfe in Grün (weiter), Rot (Kampf) und Stein, Steine in eingelassenen Feldern; Grafiken aus „Free Basic Pixel Art UI for RPG“ von craftpix.net',
      'Jeder Magier greift anders an: Geisterrufer schicken schlingernde Geisterschwaden, Ahnenrufer Ahnenschädel, Arkanisten umkreiste Zauberkugeln, Sirenen Wassertropfen, Sternfeuer Sternschnuppen vom Himmel, Mondpriesterinnen Mondsicheln, der Schattenkonvent Schattenkugeln mit Rauch, Gorgonen einen versteinernden Blick, Titanenrufer Felsbrocken, Geisterbeschwörer kreisende Runen, Totenbeschwörer grüne Grabflammen, Sternmagier Sternbolzen, Hochmagier Lichtstrahlen, Sturmgeister Blitze und Klagegeister Schallwellen – jeweils mit eigenem Einschlag',
      'Schlachtplan neu: Das Strategie-Fenster empfiehlt bis zu drei Pläne, die zu deinem aufgestellten Heer passen, und sagt warum; unpassende sind ausgegraut mit dem, was fehlt. Die Stufe des Generals schaltet nichts mehr frei, sie macht ihn schneller',
      'Der Plan ist sichtbar: beim Aufstellen Pfeile und Aufgaben auf der Karte, in der Schlacht ein Aufgabenzeichen an jedem Feldzeichen und Meldungen im Kampflog, danach im Ergebnis-Fenster, wie viele Regimenter ihren Befehl ausgeführt haben',
      'Schlachten laufen deutlich flüssiger: Ändert sich mitten im Kampf das Gelände (Krater, Eis, Erdwall, Brand), wird nur noch der betroffene Ausschnitt der Karte neu gemalt statt der ganzen – das hielt das Spiel auf dem Handy jedes Mal fast eine Sekunde an. Je Schlachtschritt wird nur noch das Feld erneuert statt der ganzen Seite, Feldzeichen gleiten ohne Neuvermessen der Seite, und die Umgebungs-Animation belastet die Grafikkarte nur noch halb so oft',
      'Leistungswächter: Stockt die Schlacht auf deinem Gerät länger als drei Sekunden, nimmt das Spiel selbst Last heraus – erst Spuren, die Hälfte der Funken und eine ruhigere Umgebungs-Animation, dann die doppelte Auflösung',
      'Reiterei, Tiere und Flieger wenden viermal so schnell und sind standhafter (+2): Sie standen doppelt so lange wie Fußvolk beim Umformieren still und flohen mehr als doppelt so oft – oft, bevor sie einmal zugeschlagen hatten',
      'Reiterei und Jäger lauern nicht mehr endlos: Nach 8 Sekunden gehen sie auf Schützen und Geschütze los, nach 25 Sekunden auch auf frische Blöcke – und sofort, wenn sie beim Warten beschossen werden',
      'Rohstoffe und Element-Steine als Pixelbilder (Erz, Barren, Holz, Leder, Kristall, Pulver, Kräuter, Knochen …), je Güte ein eigenes Bild in doppelter Auflösung, auch Pferde haben jetzt eins; Rand nach Güte wie Seltenheitsstufen: 1 grau, 2 grün, 3 blau, 4 lila, 5 orange, ab 6 gold (ab 4 mit Schein)',
      'Falkner der Hochelfen halten mehr aus und schlagen härter zu (28 statt 16 LP, Angriff 5), Raketenwerfer der Zwerge treffen härter (Angriff 3)',
      'Orks gestärkt (Messung über 100 Feldzüge: 45 % Siege): Bluthunde, Geißler, Keilerreiter und Spießbauern halten mehr aus, Bluthunde, Geißler, Ordensritter, Keilerreiter, Spießbauern und Hauer schlagen härter zu',
      'Kein Sieg mehr durch bloßes Abwarten: Fällt 22 Sekunden lang kein Schlag, suchen beide Heere den Feind – vorher konnten lauernde Reiter oder wartende Flügel eine Schlacht ohne Kampf auslaufen lassen',
      'Strategien repariert: Der General führt das ganze Heer (nicht nur, wer nah bei ihm steht), nach seinem Fall gelten die letzten Befehle weiter, und haltende Regimenter greifen ein, wenn der Nachbar kämpft oder der Feind nicht kommt – niemand steht mehr die ganze Schlacht untätig',
      'Zauber der Elementar-Charaktere sind weithin sichtbar: jeder hat ein eigenes Bild – Lichtsäule, Blitze vom Himmel, Ranken, Risse im Boden, Geisterschwarm, Sog, Zeitringe, Blutregen –, dazu ein Strahl vom Zaubernden und eine leuchtende Wirkfläche',
      'Jede Mischung aus einfachen Element-Steinen ergibt jetzt etwas Eigenes: 44 neue Rezepte (Waffen, Rüstungen, Banner, Talismane, Artefakte, Tränke) – auch ein einzelner Stein wird zu einem kleinen Trank. Bestehende Rezepte bleiben, wo sie sind',
      'Rezeptbuch der Alchemie: merkt sich auf deinem Gerät jede hergestellte Mischung mit Zutaten und Wirkung, Unentdecktes als Zähler – Knopf im Alchemie-Reiter und im Menü ☰',
      'Mischungen ohne Rezept waren zu stark (drei Arkan ergaben ein Amulett mit +4 Angriff, drei Stein +8 Rüstung). Jetzt zählt der Grundwert des häufigsten Rohstoffs nur einmal, und das Ergebnis ist eine Güte niedriger – Rezepte sind immer besser',
      'Edle Rohstoffe (Güte 4+) sind wie seltene Element-Steine überall als „✦ selten“ markiert, mit Funkelstern und ab Güte 7 mit Lichtschein',
      'Kartenwahl als Fenster in der Mitte: Nach dem Schlachtbericht erscheinen die nächsten Schlachtfelder als Karten mit Beschreibung und Gelände, die Rangliste klappt darunter auf',
      'Spielstand im Einzelspiel: Der Feldzug speichert sich laufend im Browser und lässt sich auf dem Startbildschirm mit „Feldzug fortsetzen“ weiterspielen – auch nachdem der Browser geschlossen wurde. Wer mitten in der Schlacht schließt, macht danach weiter; das Ergebnis steht fest',
      'Server räumt täglich auf: Mehrspieler-Partien ohne Zug seit 45 Tagen verfallen, allein gestartete (nur KI-Gegner) schon nach 14 Tagen'
    ]
  },
  {
    v: '0.16.0',
    t: [
      '„Rest automatisch wählen“ und „Automatisch aufstellen“ gibt es nur noch im Test-Build – Draft und Aufstellung macht man selbst; freie Plätze auf dem Feld zeigt die Befehlsleiste',
      'Nach jeder Schlacht öffnet sich das Ergebnis als Fenster: Sieg oder Niederlage, Score, Verluste beider Seiten, Auszeichnungen (Schlachtentscheider, Vernichter, Fels in der Brandung) und die Leistung jedes Regiments – „Weiter“ direkt im Fenster',
      'Aufstellen: Befehlsleiste über der Karte – Strategie, Charaktere ohne Regiment und freie Plätze leuchten, solange dort etwas zu tun ist; Strategien wählt man in einem eigenen Fenster statt weit unten',
      'Seltene Element-Steine: etwa einer je vier bis fünf Drafts (vorher fast in jedem) und überall klar markiert – goldener Ring mit Funkelstern, im Draft goldener Rahmen und Schild „✦ selten“',
      'Edle Rohstoffe kommen jetzt wirklich vor: etwa jeder zehnte Kristall, Arkan, Kräuter, Silber oder Stein im Draft hat Güte 4–6 (vorher fast nie)',
      'Seltene Steine ergeben immer etwas Besonderes: ohne eigenes Rezept eine Reliquie ihres Elements (Waffen, Harnische oder Standarten mit einer Kraft wie Blitzkette, Seelenraub, Nebelleib oder Lebensraub); auch Ausrüstung aus Rohstoffen bekommt mit einem seltenen Stein dessen Kraft',
      'Sammelboni entfernt: keine Stufen mehr für 3/6/9 gleiche Rohstoffe – damit entfallen auch Wachtürme, Arkane Augen, Silberschatz (Späher, Söldner, Bestechung) und Elementarbund. Stärke kommt aus Einheiten, Ausrüstung und Alchemie',
      'Feldlager-Boni vorerst abgeschaltet (Drill, Zuversicht, Lagerwache, Aufklärung, Spürnase, Plünderer, Jagd, Belagerungsgerät, Pioniere, Wetterkunde, Brandrodung, Hain): keine Wirkung und keine Anzeige mehr, bis sie überarbeitet zurückkommen. Das gegnerische Heer sieht man damit erst in der Schlacht',
      'Aufklärer (vor allem leichte Reiterei, steht auf der Einheitenkarte) dürfen 15 Schritt vor dem Aufstellungsstreifen stehen – eine gepunktete Linie zeigt das Vorfeld',
      'Spuren im Gelände: Fußvolk hinterlässt Fußabdrücke, Reiter Hufspuren, Tiere Tatzen, Riesen große Abdrücke, Geschütze und Streitwagen Radspuren – Feuerwesen brennen sie ein, bei Regen und im Sumpf dunkler, bei Frost im Raureif; Flieger und Geister hinterlassen keine',
      'Waffen und Rüstungen der Regimenter heißen in der Mehrzahl: Diamantklingen, Mithril-Kettenhemden, Steinhautharnische …'
    ]
  },
  {
    v: '0.15.0',
    t: [
      'Tutorial: geführter erster Feldzug mit Hinweiskarten – Knopf „📖 Tutorial“ auf dem Startbildschirm und im Menü ☰, jederzeit neu startbar (nur Einzelspiel)',
      'Ausrüstungsplätze: Regimenter tragen Banner, Rüstung und Waffe; Charaktere tragen Talisman, Artefakt und einen Trank oder Zauber',
      'Reiter „Ausrüsten“ neu: jedes Regiment und jeder Charakter mit seinen Plätzen, das Lager nach Platz sortiert – Gegenstand auf den passenden Platz ziehen oder antippen',
      'Charaktere kämpfen mit: Der Held steht als eigene Figur im Regiment, hat eigene LP und Angriff, fängt ein Viertel des Schadens ab – fällt er, endet sein Bonus',
      'Talismane wirken als Aura auf alle eigenen Regimenter im Umkreis (Angriff, Rüstung, Standhaftigkeit, Heilung, Initiative)',
      'Tränke und Zauber wirken einmal je Schlacht: Heiltrank, Wuttrank, Eiltrank, Steinhauttrank, Mutelixier, Feuer- und Frostrolle',
      'Kristall, Arkan, Kräuter, Silber und Stein gibt es jetzt auch in den seltenen Güten 4 bis 6 – Silber etwa als Mithril, Adamant und Orichalkum (Silber der Güte 3 heißt jetzt Feinsilber)',
      'Alchemie nach Seltenheit: aus einfachen Element-Steinen und gewöhnlichen Rohstoffen entstehen nur einfache Dinge; starke Gegenstände, große Wesen und Charaktere brauchen einen seltenen Element-Stein oder einen edlen Rohstoff',
      'Edle Rohstoffe (Güte 4–6) zählen als eigene Zutat mit 24 eigenen Rezepten – u. a. Kettenhemd, Plattenpanzer, Harnisch und Klinge aus Mithril, Adamant oder Orichalkum (je nach bestem Silber der Mischung), Sternenstahlklinge, Drachenbanner, Sternenkrone, Elixier des Lebens',
      'Je mehr und je seltener die Steine, desto besser das Ergebnis: die Güte (2–6) steigt mit der Zahl und Seltenheit der Zutaten und verstärkt Werte, Fähigkeiten und Tränke; Wesen und Charaktere werden ab Güte 5 stärker',
      'Alchemie mit Rohstoffen: Kristall, Arkan, Kräuter, Silber und Stein in die Fassungen setzen – allein oder mit Element-Steinen – ergibt Banner, Rüstungen, Waffen, Talismane, Artefakte, Tränke und Zauber',
      'Auf dem Schlachtfeld sichtbar: Bannertuch am Feldzeichen, Schein der Waffe an der Front, Aura-Ring der Talismane, der Held mit goldenem Ring; Seitenleiste mit Kronen-Zeichen für den Helden',
      'Rüstungen sieht man: Mithril, Adamant und Orichalkum, Silberkettenhemd, Goldschuppenpanzer, Kristall-, Runen- und Obsidianrüstung färben die Figuren des Regiments in ihrem Werkstoff, Metall und Kristall blitzen im Licht; Stein, Rinde, Schuppen, Schatten und Nebel färben matt',
      'Kampflog meldet eingesetzte Tränke und Zauber und gefallene Helden',
      'Regeln ergänzt: neue Abschnitte Ausrüstung und Alchemie, Held im Regiment, edle Rohstoffe',
      'Bisherige Gegenstände und Talismane kommen automatisch auf die neuen Plätze – was dort nicht passt, liegt im Lager'
    ]
  },
  {
    v: '0.14.0',
    t: [
      'Seitliche Aufstellung: Etwa jede dritte Schlacht steht ihr euch links und rechts gegenüber statt unten und oben – gleiches Gelände, nur die Aufstellungszonen liegen anders (vorerst nur im Einzelspiel)',
      'Figuren und Gefallene mit deutlicher dunkler Außenlinie, auch die Elementarwesen – besser zu erkennen auf jedem Gelände',
      'Kleine Umgebungs-Animationen: Rauch aus den Schornsteinen der Dörfer, Schmetterlinge über Wiesen, Libellen und springende Fische an Seen, Glühwürmchen im Wald, Blasen auf Lava, Staub im Sonnenlicht',
      'Tiere reagieren auf die Truppen: Hasen, Schafe, Füchse und Echsen laufen davon, Rehe am Waldrand springen in Sätzen weg, Krähentrupps und Enten fliegen auf und landen an ruhigen Plätzen, Reiher stehen am Ufer und heben schwerfällig ab, Schmetterlinge stieben auseinander',
      'Lagerfeuer mit Rauch und Flackern über jedem Armeelager; Regimenter im Wasser ziehen Kielwasser hinter sich her'
    ]
  },
  {
    v: '0.13.0',
    t: [
      'Neue Grafik-Engine (WebGL): gemalte Figuren für jedes Modell mit Laufen, Ausholen, Zuschlagen, Schießen und Fallen; Geschosse im Bogen, Mündungsfeuer, Pulverdampf, Funken, Staub und Krater; Wolkenschatten und Licht; Gefallene bleiben liegen',
      'Kamera in der Schlacht: mit zwei Fingern oder Mausrad zoomen, ziehen zum Verschieben, Doppeltippen oder ⟲ setzt zurück',
      'Lebendige Karte: Wahrzeichen leuchten mit Aura, Runenring und aufsteigenden Funken; Wolken ziehen, bei klarem Wetter fallen Sonnenstrahlen; Winter mit Schnee (bei Regen und Sturm Hagel), Aschland mit Asche und Glut, Wüste mit Sandschleiern; Herbstlaub weht aus den Wäldern; Seen glitzern und kräuseln sich, Flüsse fließen; Wiesen und Felder wogen im Wind; Vögel ziehen mit Schatten über das Feld, Hasen, Schafe, Füchse und Echsen streifen umher; Mühlen neu gezeichnet mit drehenden Flügeln; Fahnen wehen auf Türmen, Tempeln, Schreinen und Häusern',
      '100 Karten: 25 neue (u. a. Weltentor, Gestrandet, Marktbrunnen, Eissee, Mühlental, Riesenkreis, Lavafelder) mit den Wahrzeichen Portal, Schiffswrack, Brunnen und Statue',
      'Jede Karte in vier Varianten: Original, links/rechts gespiegelt, um 180° gedreht oder beides – jede Schlacht würfelt eine aus (im Mehrspieler für alle gleich)',
      'Elementar-Charaktere neu: neun eigene Gestalten (Sonnenorakel, Gewitterhexe, Hainmutter, Knochenkönig, Seelenhirte, Abgrundrufer, Nichtsprecher, Stundenweber, Blutgräfin), jede mit einem starken Schlachtfeldzauber',
      'Magische Regimenter (Zauberer, Beschwörer, Priesterinnen, Elementarwesen) verschießen leuchtende Zaubergeschosse in ihrer Farbe',
      'Kombinierte Regimenter schwächer: Stufe 2 bekommt +20 % LP und +1 Angriff (vorher +40 %) – sie sind jetzt etwa so stark wie zwei Regimenter der Stufe 1',
      'Plänkler-Reiterei steht enger und mit kleineren Figuren',
      'Verzauberte Regimenter und solche mit Alchemie-Gegenstand: kräftiger, pulsierender Schein und ein Stern am Feldzeichen',
      'Schlacht: Lebensbalken und Zustände (brennt, erstarrt, festgehalten, flieht, verpatzte Mutprobe) direkt am Feldzeichen',
      'Schlacht: Regimenter auf dem Feld antippen zeigt alle Details – Werte, ausgeteilter und erlittener Schaden, Vernichtungen, Formation, Gegenstand, Charakter',
      'Seitenleiste nennt das Ziel („Kämpft mit …“, „Beschießt …“) und die letzte Mutprobe samt Grund',
      'Neuer Kampflog: Vernichtungen, Fluchten, Mutproben, Sammeln – neueste zuerst',
      'Alchemie mit drei Fassungen: Steine einsetzen, kombinieren – was herauskommt, verrät das Spiel vorher nicht',
      'Alchemie: runde Fassungen in Steinform; nach dem Kombinieren zeigt eine Ergebniskarte, was aus welchen Steinen entstanden ist – mit Werten, Zauber oder Wirkung',
      'Aufstellen: Reserve, Feld, Charaktere und Gegenstände als Raster statt langer Liste',
      'Gegenstände und Talismane stehen nur noch im Reiter „Ausrüsten“ – nicht mehr bei den Rohstoffen und unter „Jetzt möglich“',
      'Seltene Steine noch seltener (etwa einer je drei Drafts am ganzen Tisch)',
      'Neun Meisterstücke, nur mit seltenen Steinen: Heiliger Schein, Gewitter, Wiederkehr, Seuche, Seelenfang, Tiefendruck, Leerenschlund, Zeitschleife, Blutpakt',
      'Rezepte neu gemischt',
      'Neuer Reiter „Ausrüsten“: Regimenter und Charaktere links, Gegenstände mit ihren Werten rechts – per Ziehen und Ablegen anlegen, tauschen oder zurück ins Lager',
      'Wetter sichtbar: Regen mit Spritzern, Sturm mit Blitzen, Nebelschwaden, Schneefall bei Frost',
      'Wesen als gemalte Figuren statt runder Marken: Golems, Drachen und Vögel mit Flügelschlag, Schlangen, Geister, Feuerkerne, Gewitterwolken – in der Farbe ihres Elements, Flieger schweben über ihrem Schatten',
      'Volksstein abgeschafft: Kein Rohstoff gibt mehr einen Bonus. Die betroffenen Einheiten behalten ihre Werte – der frühere Zuschlag (+10 % LP, +1 Angriff) steckt jetzt fest in ihrem Profil',
      'Fix: „Schneller“, „Überspringen“ und die Seitenleiste in der Schlacht reagieren jetzt bei jedem Antippen'
    ]
  },
  {
    v: '0.12.0',
    t: [
      'Moral: Regimenter fliehen nicht mehr vor dem Feindkontakt, nur weil sie allein stehen (vor allem Reiterei); Paniktest erst ab 25 % Verlust in kurzer Zeit; Standhaftigkeit +1',
      'Alchemie für alle Völker gleich: 1–3 Element-Steine werden kombiniert – heraus kommt ein Elementarwesen, ein Charakter oder ein Gegenstand mit genau einer Fähigkeit (63 Rezepte); ohne Rezept ein Talisman mit den addierten kleinen Boni der Steine',
      'Kein Essen, Beschwören, Runenschlagen, Bannerweihen oder Munitionladen mehr mit Element-Steinen',
      'Seltene Steine wirklich selten: im Schnitt einer je Draft am ganzen Tisch',
      'Rezepte ohne Muster: welche Mischung was ergibt, folgt keiner Regel – gleiche Steine sind nicht immer ein Wesen, seltene nicht immer ein Charakter; jedes Rezept braucht höchstens einen seltenen Stein',
      'Präzisere Einheiten: Stufe 1 und 2 haben genau eine Fähigkeit, Stufe 3 höchstens zwei; 27 doppelte Einheiten gestrichen (ihre Steinpaare bauen nichts mehr)',
      'Balance neu gemessen nach dem Umbau',
      'Einheitenbaum neu: jede Einheit zeigt ihre eigenen Fähigkeiten und die nötigen Steine',
      'Lesezeichen zeigen den Bauweg: im Baum sind die noch zu bauenden Einheiten markiert (gestrichelt = zu bauen, gold = jetzt baubar, grün = im Heer), dazu Fortschritt und nächster Schritt',
      'Beim Bauen: Einheitenbaum und Lesezeichen-Überblick direkt bei den Rohstoffen; Bau- und Kombi-Optionen auf dem Weg zu einem Lesezeichen sind mit 🔖 markiert',
      'Rezeptbuch entfernt – der Einheitenbaum ersetzt es; Gelände und Armeelager stehen jetzt in den Regeln'
    ]
  },
  {
    v: '0.11.0',
    t: [
      'Alchemie: neun neue, seltene Element-Steine (Licht etwas häufiger, dazu Blitz, Leben, Tod, Geist, Tiefe, Leere, Zeit, Blut) – Joker im Draft',
      'Bis zu drei Element-Steine je Regiment, jede Zusammenstellung (auch doppelte Steine) hat eine eigene Wirkung – über 600 Essenzen, ausprobieren und entdecken, nichts davon steht im Spiel',
      'Jedes Volk trägt die Steine auf seine Weise auf: Barbaren essen sie, Zwerge schlagen Runen, Orks weihen Banner (Kraft strahlt aus), Hochelfen laden Munition, Dunkelelfen nähren ihre Wesen; Grundsteine behalten eine kleine Einzelwirkung',
      'Einheitenbaum direkt aus dem Draft erreichbar; Infos zu jeder Einheit in zwei Stufen (Kurz / Ausführlich)',
      'Lesezeichen: Einheiten im Baum merken – im Draft stehen die noch fehlenden Steine, passende Steine im Pack sind markiert',
      'Gegner im Überblick beim Draften: alle Heere mit Volk, Bilanz, Schwerpunkt und Sammelboni; ab dem zweiten Pack eine Einschätzung, was sie bauen könnten',
      'Armeelager als echtes Lager je Volk statt Plakette: Barbaren Jurten mit Pfahlring und Totem, Dunkelelfen Säulenpavillon mit Feuerschale, Zwerge Pagodenzelte mit Laternen und Trommel, Orks gestreifte Wappenzelte mit Koppel, Hochelfen Sechseckpavillons mit Schanzkörben und Geschütz; Fahne zeigt die Seite',
      '25 unsymmetrische Karten (75 insgesamt), u. a. Bergsturz, Fischerdorf, Krater, Flussdelta, Klosterberg, Flussbiegung und Lavastrom – die Kartenvorschau zeigt „ungleiche Seiten“ an',
      '27 weitere Karten (50 insgesamt), u. a. Vulkanschlund, Flussinsel, Schlucht, Kreuzfurt, Teufelsmoor, Dünenmeer und Zwillingspyramiden; neues Biom Aschland; Lava- und Ascheflächen; neue Wahrzeichen Windmühle, Friedhof, Kristallfelsen, Drachenschädel und Schrein',
      'Wahrzeichen-Karten: Sonnentempel, Steinkreis, Weltenbaum, Gefallener Koloss, Wachtürme und Stufenpyramide – Tempel, Steinkreis, Turm und Koloss geben Deckung wie Ruinen, der Weltenbaum ist Wald, die Pyramide eine Anhöhe in fünf Terrassen',
      'Kartenvorschau vor dem Draft: Name, Biom, Wetter und eine kurze Beschreibung der kommenden Schlacht (alle 23 Karten)',
      'Neue Karten mit eigenen Biomen: Schneepass (Winter), Oase (Wüste), Herbstwald (Herbst), Heidemoor (Heide) und Gratweg – 17 Karten insgesamt',
      'Hügel nicht mehr kreisrund: unregelmäßige Ränder und lange Höhenzüge auf allen Karten; Gegenstücke sind exakt gespiegelt, die Karten bleiben fair',
      'Karten detaillierter: doppelte Auflösung; Grasbüschel und Blumen vor allem nahe an Wald, Wasser, Hügeln und Dörfern; Hügel mit unregelmäßiger Form, Licht von oben links, Hangschraffen und Felsen auf der Kuppe; Schilf im Sumpf, Uferschaum, Ackerfurchen, Gärten und Schornsteine im Dorf, Säulenstümpfe in Ruinen, Glut in der Asche',
      'Einzelmodelle mit dünner schwarzer Kontur',
      'Feste Formationen je Einheit: schwere Reiterei im Keil, Pikenblöcke im Karree (keine Flanke, Sturmangriffe halb so wuchtig, langsamer), Plänkler locker verstreut, Schildwälle dicht, Bauernhaufen als Horde',
      'Horden: Spießbauern (100), Plünderer (110) und Säbelbrüder (80) mit vielen schwachen Kämpfern bei gleicher Gesamtstärke',
      'Stellungswahl entfällt – die Formation steht im Profil und im Regelbuch',
      'Reiterei ohne Feindsicht hält ihren Flügel auf Höhe der eigenen Front, statt vorzupreschen, umzukehren oder alten Sichtungen nachzureiten; Lauerplätze bleiben stehen statt zu pendeln',
      'Balance nach den Formationen (200 Feldzüge je Volk): Axtkrieger und Häuptlingsreiter stärker, mehr Speerwerfer – alle Völker zwischen 48 und 52 %',
      'Flüssigere Bewegung: Reiterei reitet im Schritt der Front mit statt anzuhalten und anzufahren; kurze Stopps werden überbrückt, Regimenter verlieren beim Stocken nicht den ganzen Schwung; Figuren laufen im Takt der Schlacht (tiefe Formationen hinken nicht mehr nach), Karree-Figuren springen bei Verlusten nicht mehr um',
      'Fix: Anzeige „Siege“ in der Kopfzeile',
      'Fix: Beim Verschieben des Arkanen Auges blitzte das Bild der letzten Schlacht samt Einheiten auf'
    ]
  },
  {
    v: '0.10.0',
    t: [
      'Startbildschirm: Wappen der fünf Völker statt Unterzeile',
      'Bestenliste nach Feldzuglänge: je Zahl der Schlachten eine eigene Liste, umschaltbar',
      'Kein „Unentschieden“ mehr in Ergebnis, Rangliste und Bestenliste',
      'Kombinierte Einheiten deutlich stärker: Stufe 2 +40 % LP und +2 Angriff, Stufe 3 +60 % LP und +4 Angriff',
      'Aufgeräumt: Kriegsrat (kommt später neu), Gold, Rekruten, Einheitenbefehle und Unentschieden-Reste entfernt; Wetterkunde jetzt als Knopf beim Aufstellen',
      'Balance (420 Feldzüge je Volk gemessen): Barbaren und Dunkelelfen gestärkt (Häuptlingsreiter, Plünderer, Menhirwächter, Klingenschar, Tempelwächter), Hochelfen-Fernkampf gedämpft (Silberbogner, Falkonett) – alle Völker zwischen 47 und 52 %',
      'Turnierritter (Orks) sind jetzt ein Regiment aus 10 Reitern statt eines Einzelkämpfers',
      'Feldlager-Boni neu belegt: Spürnase bemerkt Versteckte aus doppelter Entfernung, Geleitschutz gibt +5 Moral',
      'Einzelmodelle haben ihre Form statt Kreisen: Fußvolk, schweres Fußvolk, Reiter auf Pferd, Tiere, Kolosse, Flieger, Kanonen, Ballisten und Wurfmaschinen (Draufsicht)',
      'Jedes Volk trägt eigene Kopfbedeckung: Barbaren Hörnerhelm, Dunkelelfen Kammhelm, Zwerge Kegelhut, Orks Topfhelm, Hochelfen Barett mit Feder',
      'Jede Einheit hat ihr eigenes Wappenbild (auch Kombinationen und Wesen) statt des geteilten Doppelwappens; gleiche Rollen zeigen dasselbe Motiv in Volksausführung (z. B. Bogen, Schild, Reiter)',
      'Einzelmodelle tragen ihre Waffe: Schwert, Axt, Speer, Pike, Lanze, Bogen, Armbrust, Büchse, Stab u. a. – sie zeigt nach vorn und dreht mit; Kombinationen erben die passende Waffe',
      'Bestenliste mit Score: Jede Schlacht zählt nach Sieg, Deutlichkeit, Tempo und Kräfteverhältnis, dazu der Feldzug; nach jeder Schlacht steht dein Zuwachs im Ergebnis',
      'Bewegung: Regimenter prüfen Gelände nur noch kurz voraus, durchqueren seichte Furten in Linie und laufen kaum noch Umwege um flaches Wasser',
      'Einheitenbaum im Menü: alle Völker, Stufe 1 → 2 → 3 mit Verbindungslinien; Antippen zeigt Werte, Herkunft und was daraus wird (Dunkelelfen zusätzlich mit Elementarwesen). Jeder Knoten zeigt die nötigen Steine: gefüllt = im Lager, hohl = fehlt, umrandet = steckt schon in einem Regiment'
    ]
  },
  {
    v: '0.9.2',
    t: [
      'Bestenliste: Das Namensfeld wird beim Neuzeichnen nicht mehr ersetzt – die Handy-Tastatur bleibt offen'
    ]
  },
  {
    v: '0.9.1',
    t: [
      'Bestenliste: Die Handy-Tastatur bleibt beim Eintragen des Namens offen und verdeckt das Feld nicht mehr'
    ]
  },
  {
    v: '0.9.0',
    t: [
      'Startbildschirm mit Versionsnummer und dieser Änderungsliste; danach Auswahl Einzelspiel, Mehrspieler oder Bestenliste',
      'Feldzug beenden: im Einzelspiel jederzeit; im Mehrspieler beendet der Gastgeber für alle, andere steigen aus (ihr Platz wird KI)',
      'Feldzug einrichten: 2–5 Heere, beteiligte Völker und 4–12 Schlachten – im Einzel- und Mehrspieler',
      'Regimenter als Schwarm einzelner Modelle; sie laufen um Hindernisse und eigene Türme herum',
      'Bewegung: vorausschauen, seitlich Platz machen, Schlachtlinie halten, erst zum Umfassen beschleunigen',
      'Beschwören und Ähnliches mit einem Klick',
      'Rohstoffe gleichmäßig selten; Element-Steine schon in Runde 1 (seltener)',
      'Charaktere werden beim Aufstellen einer Einheit zugewiesen; Aufwerten eindeutiger',
      'Silber-Boni neu, mit Hinweis vor der Schlacht',
      'Kriegsrat vorerst abgeschaltet',
      'Dunkelelfen-Wesen kosten drei gleiche Steine und wirken stärker',
      'KI plant ihr Heer nach Rollen (Linie, Fernkampf, Reiterei …)',
      'Balance: alle Völker etwa bei 50 % Siegquote'
    ]
  },
  {
    v: '0.8.0',
    t: [
      'Mehrspieler mit Lobby, asynchron; freie Plätze übernimmt die KI',
      'Neue Adresse: die-kampagne.up.railway.app',
      'Draft zeigt immer die möglichen Einheiten, mit Symbol für den Einheitentyp',
      'Essen und Verzaubern zeigen, welche Werte sich ändern',
      'Größere Knöpfe bei der Wahl des nächsten Schlachtfelds',
      'Flüssigere Bewegung; Einheiten verhalten sich nach ihrem Typ',
      'Boni nur von aufgestellten Einheiten; Anzeige „Aktuell aufgestellt“',
      'Keine Leben mehr: feste Zahl an Schlachten, keine Unentschieden, längere Schlachten',
      'Balance über einzelne Einheiten statt pauschaler Lebenspunkte',
      'Bauen mit einem Klick auf die vorgeschlagene Einheit; eigene Einheiten überlappen nicht mehr'
    ]
  }
];

/* Zeilen für Module, die das Release noch zurückhält (build.json, "hold"): Sie erscheinen in der neuesten Version,
   sobald das Modul geladen ist – im Test-Build also sofort, im Release erst nach dem Einbau.
   Beim Einbau: Zeile in den Block der Version verschieben, in der das Modul freigegeben wird. */
const CHANGES_HELD = [];
/* Änderungsliste, wie sie angezeigt wird: CHANGES plus die Zeilen geladener, noch zurückgehaltener Module */
const changeList = () => {
  const held = CHANGES_HELD.filter(h => h.on()).map(h => h.t);
  return held.length ? [{ ...CHANGES[0], t: [...held, ...CHANGES[0].t] }, ...CHANGES.slice(1)] : CHANGES;
};
