/* Autobattler · Version und Änderungsliste (neueste zuerst) – bei jedem Release oben ergänzen; reine Fixes erhöhen die Nummer nicht */
const VERSION = '0.16.0';
const CHANGES = [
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
