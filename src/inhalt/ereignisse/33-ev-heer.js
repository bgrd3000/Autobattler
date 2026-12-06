/* Autobattler · Ereignis-Karten: das Heer – Rollen und Regimenter, fremde und seltene Einheiten, Charaktere und
   Helden, das eigene Volk und angelegte Gegenstände.
   Aufbau einer Karte: siehe 33-events.js. */
Object.assign(EVT, {
  /* Rollen und Regimenter */
  bestien: {
    n: 'Die Bestien hungern',
    when: 'any',
    need: X => X.role('monster') + X.cls('beast') > 0,
    why: () => 'Ungeheuer im Heer',
    t: () => 'Die Bestien zerren an den Ketten. Sie wollen Fleisch.',
    o: [
      { n: 'Füttern', d: () => `Gib 1 Knochen oder 1 Pferde ab: ${ewD.fear([...evRole('monster'), ...evCls('beast')], 'die Ungeheuer')}, dazu +3 Angriff.`, ok: () => evStone('c').length + evStone('o').length > 0, go: () => (evPay(evStone('c').length ? 'c' : 'o'), ew.fear([...evRole('monster'), ...evCls('beast')]), ew.big([...evRole('monster'), ...evCls('beast')], 'atk', 3), 'Blutig und satt brüllen sie.') },
      { n: 'Hungern lassen', d: () => ewD.wnd([...evRole('monster'), ...evCls('beast')], 30, 'Die Ungeheuer'), go: () => (ew.wnd([...evRole('monster'), ...evCls('beast')], 30), 'Gereizt und matt.') }
    ]
  },
  pferde: {
    n: 'Lahme Pferde',
    when: 'any',
    need: X => X.role('reiter') >= 2,
    why: () => 'Reiterei im Heer',
    t: () => 'Nach dem langen Ritt lahmen mehrere Pferde.',
    o: [
      { n: 'Ersatzpferde', d: () => 'Gib 1 Pferde ab.', ok: () => evStone('o').length > 0, go: () => (evPay('o'), 'Frische Pferde gesattelt.') },
      { n: 'Schonen', d: () => ewD.big(evRole('reiter'), 'ini', -3, 'Die Reiterei'), go: () => (ew.big(evRole('reiter'), 'ini', -3), 'Die Reiterei schont die Tiere.') }
    ]
  },
  zauberstreit: {
    n: 'Streit der Zauberer',
    when: 'any',
    need: X => X.role('magier') >= 2,
    why: () => 'Mehrere Magier im Heer',
    t: () => 'Die Magier streiten über die Sterne. Funken fliegen, ein Zelt brennt.',
    o: [
      { n: 'Schlichten', d: () => `Gib 1 Arkan ab: ${ewD.big(evRole('magier'), 'atk', 3, 'die Magier')} (sie wetteifern).`, ok: () => evStone('a').length > 0, go: () => (evPay('a'), ew.big(evRole('magier'), 'atk', 3), 'Gemeinsam stärker.') },
      { n: 'Ausfechten lassen', d: () => `Ein Magier-Regiment beginnt angeschlagen (−${EWQ.wnd} % LP).`, go: () => (ew.wnd([evPickU(evRole('magier'))]), 'Einer verliert das Duell.') }
    ]
  },
  schuetzenfest: {
    n: 'Schützenfest',
    when: 'any',
    need: X => X.role('schuetzen') >= 2,
    why: () => 'Schützen im Heer',
    t: () => 'Die Schützen wetten, wer den Apfel vom Pfahl schießt.',
    o: [
      { n: 'Preis stiften', d: () => `Gib 1 Silber ab: ${ewD.big(evRole('schuetzen'), 'atk', 3, 'alle Schützen')}.`, ok: () => evStone('s').length > 0, go: () => (evPay('s'), ew.big(evRole('schuetzen'), 'atk', 3), 'Geschärfte Augen.') },
      { n: 'Sehnen tauschen', d: () => '1 Hanf.', go: () => `Gewonnene Sehnen: ${evGain(1, 'n')}.` }
    ]
  },
  pulver: {
    n: 'Feuchtes Pulver',
    when: 'any',
    need: X => X.role('artillerie') > 0,
    why: () => 'Geschütze im Heer',
    t: () => 'Die Kanoniere fluchen: Das Pulver ist klumpig geworden.',
    o: [
      { n: 'Neues Pulver', d: () => `Gib 1 Pulver ab: ${ewD.big(evRole('artillerie'), 'atk', 3, 'die Geschütze')}.`, ok: () => evStone('p').length > 0, go: () => (evPay('p'), ew.big(evRole('artillerie'), 'atk', 3), 'Trocken und scharf.') },
      { n: 'Trocknen', d: () => `Das Pulver bleibt klamm – und es regnet weiter: ${ewD.wx('regen')}.`, go: () => (ew.wx('regen'), 'Langsam nachgeladen, nasse Lunten.') }
    ]
  },
  drill: {
    n: 'Exerzieren',
    when: 'any',
    need: X => X.role('speere') + X.role('karree') + X.role('linie') >= 2,
    why: () => 'Linientruppen im Heer',
    t: () => 'Der Feldwebel will die Reihen schließen lassen, bis es sitzt.',
    o: [
      { n: 'Drillen', d: () => 'Linie, Speere und Karree <b>fliehen nicht</b> und haben <b>+2 Rüstung</b> in der nächsten Schlacht.', go: () => { const L = ['linie', 'speere', 'karree'].flatMap(r => evRole(r)); ew.calm(L); ew.big(L, 'arm', 2); return 'Schild an Schild.'; } },
      { n: 'Ruhen', d: () => ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'hpP', 20), 'Ausgeruht.') }
    ]
  },
  horde: {
    n: 'Plünderzug',
    when: 'any',
    need: X => X.role('horde') + X.role('plaenkler') >= 2,
    why: () => 'Horden im Heer',
    t: () => 'Die Horden wollen ausschwärmen und die Gegend leerräumen.',
    o: [
      { n: 'Lass sie', d: () => `3 Rohstoffe, aber Unordnung: ${ewD.wnd(ewLow(evRegs(), 2))}.`, go: () => (ew.wnd(ewLow(evRegs(), 2)), `Beute: ${evGain(3)}. Manche kommen erst spät zurück.`) },
      { n: 'Zügeln', d: () => ewD.big([...evRole('horde'), ...evRole('plaenkler')], 'atk', -3, 'Horden und Plänkler') + ' (sie sind beleidigt).', go: () => (ew.big([...evRole('horde'), ...evRole('plaenkler')], 'atk', -3), 'Beleidigt.') }
    ]
  },
  flieger: {
    n: 'Augen am Himmel',
    when: 'any',
    need: X => X.role('flieger') + X.cls('fly') > 0,
    why: () => 'Flieger im Heer',
    t: () => 'Die Flieger kreisen über dem Lager des Gegners.',
    o: [
      { n: 'Auskundschaften', d: () => `Die Flieger sehen sein Heer: ${ewD.out(1)} – ihr fangt seine Vorhut ab.`, ok: () => evFoe().length > 1, go: () => (ew.out(1), 'Ihr kennt seine Wege und fangt die Vorhut ab.') },
      { n: 'Störangriff', d: () => `Alle Regimenter des Gegners beginnen angeschlagen (−20 % LP), deine Flieger auch (−${EWQ.wnd} % LP).`, ok: () => evFoe().length > 0, go: () => (ew.wnd(evFoe(), 20), ew.wnd([...evRole('flieger'), ...evCls('fly')]), 'Unruhe im Feindlager.') }
    ]
  },
  leichte: {
    n: 'Streifzug',
    when: 'any',
    need: X => X.role('leicht') >= 2,
    why: () => 'Leichte Reiter im Heer',
    t: () => 'Die leichten Reiter wollen dem Feind die Vorräte abschneiden.',
    o: [
      { n: 'Losschicken', d: () => `Sie verbrennen seine Vorräte: alle Regimenter des Gegners beginnen angeschlagen (−20 % LP); ${ewD.big(evRole('leicht'), 'ini', -2, 'deine leichten Reiter')} (müde).`, ok: () => evFoe().length > 0, go: () => (ew.wnd(evFoe(), 20), ew.big(evRole('leicht'), 'ini', -2), 'Der Feind hungert.') },
      { n: 'Beute holen', d: () => '2 Rohstoffe.', go: () => `Zurück mit: ${evGain(2)}.` }
    ]
  },
  fremde: {
    n: 'Misstrauen im Lager',
    when: 'any',
    need: X => X.foreign.length > 0,
    why: () => 'Fremde Regimenter im Heer',
    prep: E => (E.u = evPickU(evRegs().filter(u => U[u.t].fac !== S.fac)).uid),
    t: E => `Die eigenen Leute trauen ${evDer(E.u, 'd')} nicht über den Weg. Es gibt Streit am Feuer.`,
    o: [
      { n: 'Gemeinsames Mahl', d: () => 'Gib 1 Rohstoff ab.', ok: () => evRawN() > 0, go: () => (evPayAny(1), 'Brot und Salz verbinden.') },
      { n: 'Getrennt lagern', d: E => `${gross(evDer(E.u))} ${evV(E.u, 'fühlt', 'fühlen')} sich ausgestoßen und ${evV(E.u, 'kämpft', 'kämpfen')} nur halbherzig: −3 Angriff in der nächsten Schlacht.`, go: E => (ew.big([evU(E.u)], 'atk', -3), 'Das Regiment bleibt unter sich.') }
    ]
  },
  selten: {
    n: 'Bewunderer',
    when: 'any',
    need: X => X.rare.length > 0,
    why: () => 'Seltene Einheit im Heer',
    prep: E => (E.u = evPickU(evRegs().filter(u => U[u.t].rare)).uid),
    t: E => `${gross(evPr('von', E.u))} erzählt man sich im ganzen Land. Leute kommen, um ${evEs(E.u, 'a')} zu sehen.`,
    o: [
      { n: 'Gaben annehmen', d: () => '1 Rohstoff der Güte 3.', go: () => `Geschenkt: ${evGain(1, null, 3)}.` },
      { n: 'Vorführen', d: E => ewD.fear([evU(E.u)]), go: E => (ew.fear([evU(E.u)]), 'Die Kunde von ihnen eilt dem Heer voraus.') }
    ]
  },
  /* Charaktere und Helden */
  barde: {
    n: 'Ein Barde',
    when: 'any',
    need: X => X.heroes.length > 0,
    why: X => CHR[X.heroes[0].c].n,
    prep: (E, X) => (E.c = X.heroes[0].c),
    t: E => `Ein Barde hat ein Lied ${prCh('über', E.c, 'a')} gedichtet und singt es jeden Abend.`,
    o: [
      { n: 'Zuhören', d: () => ewD.calm(evRegs(), 'Alle Regimenter'), go: () => (ew.calm(evRegs()), 'Das Lied geht durch die Reihen.') },
      { n: 'Fortschicken', d: () => 'Er lässt einen Hanf für Saiten da.', go: () => `Zurückgelassen: ${evGain(1, 'n')}.` }
    ]
  },
  kriegsrat: {
    n: 'Kriegsrat',
    when: 'any',
    need: X => !!X.gen,
    why: X => CHR[X.gen.c].n,
    t: () => 'Der General ruft die Hauptleute ans Kartenfeuer.',
    o: [
      { n: 'Schneller Schlag', d: () => `${ewD.big(evRegs(), 'ini', 3, 'Alle Regimenter')}; ihr schlagt zu, bevor er bereit ist: ${ewD.out(1)}.`, go: () => (ew.big(evRegs(), 'ini', 3), ew.out(1), 'Der Plan steht.') },
      { n: 'Feste Verteidigung', d: () => `${ewD.terr('fort', 'me')} und ${ewD.terr('hill', 'me')}.`, go: () => (ew.terr('fort', 'me'), ew.terr('hill', 'me'), 'Gräben, Wall und Pfähle.') }
    ]
  },
  anselm: {
    n: 'Bruder Anselm pflegt',
    when: 'any',
    need: X => X.chars.some(ch => ch.c === 'wAN'),
    why: () => 'Bruder Anselm',
    t: () => 'Bruder Anselm geht mit seiner Schnabelmaske durch die Zelte.',
    o: [
      { n: 'Verbände anlegen', d: () => ewD.big(evRegs(), 'hpP', 25, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'hpP', 25), 'Geflickt und gesalbt.') },
      { n: 'Tränke brauen', d: () => '2 Kräuter der Güte 2.', go: () => `Gebraut aus Lagerresten: ${evGain(2, 'u', 2)}.` }
    ]
  },
  mira: {
    n: 'Miras alte Kompanie',
    when: 'any',
    need: X => X.chars.some(ch => ch.c === 'wMI'),
    why: () => 'Mira Sturmfeder',
    ok: () => !!evBasic(S.fac, 'speere') || !!evBasic(S.fac),
    t: () => 'Drei Überlebende aus Mira Sturmfeders alter Kompanie finden das Lager. Sie wollen wieder unter ihrem Banner kämpfen.',
    o: [
      { n: 'Aufnehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac, 'speere') || evBasic(S.fac))} kommt in die Reserve.`, go: () => `${evNeuSatz(evBasic(S.fac, 'speere') || evBasic(S.fac), 'marschiert')} unter Miras Banner.` },
      { n: 'Ein Trinkspruch', d: () => `Miras Leute kämpfen einmal mit: ${ewD.merc(evBasic(S.fac, 'linie') || evBasic(S.fac))}.`, ok: () => !!evBasic(S.fac), go: () => (ew.merc(evBasic(S.fac, 'linie') || evBasic(S.fac)), 'Auf die Gefallenen! Ein paar alte Kameraden bleiben.') }
    ]
  },
  namenlose: {
    n: 'Der Blick in den Spiegel',
    when: 'any',
    need: X => X.chars.some(ch => ch.c === 'wNA'),
    why: () => 'Die Namenlose',
    ok: () => evFoe().length > 0,
    t: () => 'Die Namenlose hält dir ihren Spiegel hin. Darin: die Schlacht von morgen.',
    o: [
      { n: 'Hineinsehen', d: () => `Du siehst das nächste Feld: ${ewD.route('four')}; und den Feind: ${ewD.out(1)}.`, go: () => (ew.route('four'), ew.out(1), 'Du weißt, was kommt – und wo er schwach ist.') },
      { n: 'Dem Feind zeigen', d: () => `Der Spiegel zeigt ihm sein Ende: ${ewD.big(evFoe(), 'atk', -3, 'seine Regimenter')}.`, go: () => (ew.big(evFoe(), 'atk', -3), 'Ein Bote trägt den Spiegel ins Feindlager.') }
    ]
  },
  kaelen: {
    n: 'Kaelens Vergangenheit',
    when: 'any',
    need: X => X.chars.some(ch => ch.c === 'wKA'),
    why: () => 'Kaelen der Graue',
    t: () => 'Ein Fremder erkennt Kaelen und nennt ihn bei einem Namen, den niemand kennt. Kaelen greift zum Schwert.',
    o: [
      { n: 'Dazwischengehen', d: () => 'Der Fremde zahlt Schweigegeld: 2 Silber.', go: () => `Er lässt ${evGain(2, 's')} da und verschwindet.` },
      { n: 'Kaelen lassen', d: () => 'Kaelens Regiment +4 Angriff und flieht nicht (er ist in Wut).', go: () => { const u = S.units.find(u => u.ch && u.ch.c === 'wKA'); ew.big([u], 'atk', 4); ew.calm([u]); return 'Kaelen schweigt – und schärft die Klinge.'; } }
    ]
  },
  /* das eigene Volk */
  volk_ba: {
    n: 'Ahnenfeuer',
    when: 'any',
    need: () => S.fac === 'ba',
    w: 2,
    why: () => 'Barbaren',
    t: () => 'Die Schamanen entzünden das Ahnenfeuer. Wer hindurchspringt, ist den Göttern geweiht.',
    o: [
      { n: 'Springen', d: () => 'Alle Regimenter +3 Angriff und fliehen nicht, beginnen aber angeschlagen (−15 % LP, Brandwunden).', go: () => (ew.big(evRegs(), 'atk', 3), ew.calm(evRegs()), ew.wnd(evRegs(), 15), 'Durch die Flammen!') },
      { n: 'Opfern', d: () => 'Gib 1 Knochen ab: ein Feuer-Stein.', ok: () => evStone('c').length > 0, go: () => (evPay('c'), `Aus der Asche: ${evGain(1, 'F')}.`) }
    ]
  },
  volk_de: {
    n: 'Intrige',
    when: 'any',
    need: () => S.fac === 'de',
    w: 2,
    why: () => 'Dunkelelfen',
    ok: X => X.regs.length > 1,
    prep: E => (E.u = evRegs().sort((a, b) => evVal(b) - evVal(a))[0].uid),
    t: E => `Ein Hauptmann ${evDer(E.u, 'g')} schmiedet Ränke gegen dich. Du hast Beweise.`,
    o: [
      { n: 'Exempel statuieren', d: E => `Furcht ist auch Disziplin: ${ewD.calm(evRegs(), 'alle Regimenter')}; ${evDer(E.u)} ${evV(E.u, 'beginnt', 'beginnen')} angeschlagen (−${EWQ.wnd} % LP).`, go: E => (ew.calm(evRegs()), ew.wnd([evU(E.u)]), 'Die Botschaft ist angekommen.') },
      { n: 'Ihn benutzen', d: () => `Er spioniert beim Feind und lenkt ihn ins Moor: ${ewD.terr('swamp', 'foe')}.`, ok: () => evFoe().length > 0, go: () => (ew.terr('swamp', 'foe'), 'Falsche Befehle im Feindlager.') }
    ]
  },
  volk_zw: {
    n: 'Das Buch des Grolls',
    when: 'any',
    need: () => S.fac === 'zw' && !!(S.evLast && S.evLast.fac),
    w: 2,
    why: () => 'Zwerge',
    t: () => `Der Schreiber trägt die letzte Schlacht in das Buch des Grolls ein. Ein Groll will getilgt werden.`,
    o: [
      { n: 'Groll eintragen', d: () => `Gegen das Volk des nächsten Gegners: ${ewD.big(evRegs(), 'atk', 3, 'alle Regimenter')}.`, go: () => (ew.big(evRegs(), 'atk', 3), 'Mit Tinte und Blut.') },
      { n: 'Wiedergutmachung fordern', d: () => '1 Silber und 1 Eisen.', go: () => `Der Groll ist bezahlt: ${evGain(1, 's')} und ${evGain(1, 'e')}.` }
    ]
  },
  volk_or: {
    n: 'Waaagh!',
    when: 'any',
    need: () => S.fac === 'or',
    w: 2,
    why: () => 'Orks',
    t: () => 'Die Orks werden unruhig. Einer schreit, alle schreien. Es wird laut.',
    o: [
      { n: 'Anheizen', d: () => 'Alle Regimenter +3 Angriff und fliehen nicht, aber −2 Rüstung.', go: () => (ew.big(evRegs(), 'atk', 3), ew.calm(evRegs()), ew.big(evRegs(), 'arm', -2), 'WAAAGH!') },
      { n: 'Prügelei', d: () => 'Das stärkste Regiment hat gewonnen: es verbreitet Furcht. Das schwächste beginnt angeschlagen.', ok: X => evRegs().length > 1, go: () => { const L = evRegs().sort((a, b) => evVal(b) - evVal(a)); ew.fear([L[0]]); ew.wnd([L[L.length - 1]]); return `${uSatz(L[0].t, 'hat')} die Prügelei gewonnen.`; } }
    ]
  },
  volk_he: {
    n: 'Sternenschau',
    when: 'any',
    need: () => S.fac === 'he',
    w: 2,
    why: () => 'Hochelfen',
    t: () => 'Die Sterndeuter lesen in der klaren Nacht die Zeichen.',
    o: [
      { n: 'Den Zeichen folgen', d: () => `Die Sterne zeigen einen verborgenen Ort. ${ewD.route('site')}.`, go: () => (ew.route('site'), 'Die Sterne stehen günstig.') },
      { n: 'Sternensplitter', d: () => 'Ein Licht-Stein.', go: () => `Vom Himmel gefallen: ${evGain(1, 'L')}.` }
    ]
  },
  /* Gegenstände im Heer */
  klinge: {
    n: 'Die Klinge ruft',
    when: 'any',
    need: () => !!evGearAny('xSW'),
    why: () => 'Klinge der Wahl',
    t: () => 'Ein fremder Ritter steht am Lagertor. Er will die Klinge der Wahl – im ehrlichen Zweikampf.',
    o: [
      { n: 'Annehmen', d: () => 'Halb und halb: der Ritter kniet nieder und kämpft einmal mit dir – oder er entkommt, und die Truppe zweifelt (deine zwei schwächsten Regimenter beginnen angeschlagen).', go: () => (pct(0.5) ? (ew.merc(evBasic(S.fac, 'reiter') || ewMercT('reiter')), 'Der Ritter kniet nieder.') : (ew.wnd(ewLow(evRegs(), 2)), 'Der Ritter entkommt verwundet, die Klinge bleibt – aber die Truppe zweifelt.')) },
      { n: 'Fortjagen', d: () => 'Nichts geschieht.', go: () => 'Der Ritter reitet fluchend davon.' }
    ]
  },
  krone: {
    n: 'Geister der Gruftkönige',
    when: 'any',
    need: () => !!evGearAny('xCR'),
    why: () => 'Krone der Gruftkönige',
    t: () => 'Nachts stehen bleiche Gestalten um das Zelt, in dem die Krone liegt.',
    o: [
      { n: 'Tribut zollen', d: () => 'Gib 2 Knochen ab: die Krone wird um eine Güte besser.', ok: () => evStone('c').length >= 2, go: () => (evPay('c', 2), evGearUp('xCR'), 'Die Geister verneigen sich. Die Krone glimmt heller.') },
      { n: 'Ignorieren', d: () => `Niemand schläft: ${ewD.big(evRegs(), 'ini', -3, 'alle Regimenter')}.`, go: () => (ew.big(evRegs(), 'ini', -3), 'Niemand schläft.') }
    ]
  },
  horn: {
    n: 'Das Horn ruft',
    when: 'any',
    need: () => !!evGearAny('xHO'),
    why: () => 'Horn der Ahnen',
    t: () => 'Um Mitternacht tönt das Horn der Ahnen von selbst. Ferne Stimmen antworten.',
    o: [
      { n: 'Lauschen', d: () => ewD.calm(evRegs(), 'Alle Regimenter'), go: () => (ew.calm(evRegs()), 'Die Ahnen ziehen mit.') },
      { n: 'Antworten', d: () => 'Ein Geist-Stein.', go: () => `Am Morgen liegt im Gras: ${evGain(1, 'G')}.` }
    ]
  },
  banner: {
    n: 'Fahnenweihe',
    when: 'any',
    need: X => X.gear.some(g => g.sl === 'b' && g.o && g.o.uid),
    why: () => 'Banner im Heer',
    prep: E => (E.u = (S.units.find(u => u.eq && u.eq.b && u.eq.b.r) || {}).uid),
    t: E => `Ein Priester will das Banner ${evDer(E.u, 'g')} weihen.`,
    o: [
      { n: 'Weihen lassen', d: E => `Gib 1 Silber ab: ${ewD.fear([evU(E.u)])}, und es flieht nicht.`, ok: () => evStone('s').length > 0, go: E => (evPay('s'), ew.fear([evU(E.u)]), ew.calm([evU(E.u)]), 'Das Banner leuchtet.') },
      { n: 'Danken', d: () => 'Nichts geschieht.', go: () => 'Der Priester segnet trotzdem.' }
    ]
  },
  artefakt: {
    n: 'Das Artefakt erwacht',
    when: 'any',
    need: X => X.gear.some(g => g.sl === 'a' && RELI[g.r] && !RELI[g.r].leg),
    why: X => RELI[X.gear.find(g => g.sl === 'a' && RELI[g.r] && !RELI[g.r].leg).r].n,
    prep: (E, X) => (E.r = X.gear.find(g => g.sl === 'a' && RELI[g.r] && !RELI[g.r].leg).r),
    t: E => `${RELI[E.r].n} summt in der Nacht. Es scheint mehr zu wollen.`,
    o: [
      { n: 'Nähren', d: () => 'Gib einen Element-Stein ab: das Artefakt wird um eine Güte besser.', ok: () => S.stash.some(s => s.type === 'st' && RES[s.k].el), go: E => { const i = S.stash.findIndex(s => s.type === 'st' && RES[s.k].el); S.stash.splice(i, 1); evGearUp(E.r); return `${RELI[E.r].n} ist gesättigt und stärker.`; } },
      { n: 'Bannen', d: () => `Die Unruhe legt sich. ${ewD.calm(ewTop(evRegs(), 3))}.`, go: () => (ew.calm(ewTop(evRegs(), 3)), 'Das Summen verstummt.') }
    ]
  },
  diebe: {
    n: 'Diebe im Lager',
    when: 'any',
    need: X => X.relS.length > 0 || X.gear.some(g => g.q >= 4),
    why: () => 'Kostbarkeiten im Tross',
    t: () => 'Schatten huschen zwischen den Wagen. Jemand hat es auf eure Schätze abgesehen.',
    o: [
      { n: 'Wachen verdoppeln', d: () => `${ewD.big(evRegs(), 'ini', -2, 'Alle Regimenter')} (übermüdet).`, go: () => (ew.big(evRegs(), 'ini', -2), 'Niemand kommt durch, aber alle sind müde.') },
      {
        n: 'Falle stellen',
        d: () => 'Halb und halb: die Diebe lassen 2 Rohstoffe zurück – oder sie nehmen einen Gegenstand aus dem Lager mit.',
        go: () => {
          if (pct(0.5)) return `Gefasst! Ihr Diebesgut: ${evGain(2)}.`;
          const i = S.stash.findIndex(s => s.type === 'rel');
          if (i < 0) return 'Die Diebe finden nichts und fliehen.';
          const n = RELI[S.stash[i].r].n;
          S.stash.splice(i, 1);
          return `Die Diebe entkommen. Ihre Beute: ${n}.`;
        }
      }
    ]
  }
});
