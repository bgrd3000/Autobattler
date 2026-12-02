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
      { n: 'Füttern', d: () => 'Gib 1 Knochen oder 1 Pferde ab: Ungeheuer +1 Angriff in der nächsten Schlacht.', ok: () => evStone('c').length + evStone('o').length > 0, go: () => (evPay(evStone('c').length ? 'c' : 'o'), evAll([...evRole('monster'), ...evCls('beast')], 'atk', 1), 'Satt und wild: +1 Angriff.') },
      { n: 'Hungern lassen', d: () => 'Ungeheuer −10 % LP in der nächsten Schlacht.', go: () => (evAll([...evRole('monster'), ...evCls('beast')], 'hpP', -10), 'Gereizt und matt: −10 % LP.') }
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
      { n: 'Schonen', d: () => 'Reiterei −1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRole('reiter'), 'ini', -1), 'Die Reiterei schont die Tiere: −1 Initiative.') }
    ]
  },
  zauberstreit: {
    n: 'Streit der Zauberer',
    when: 'any',
    need: X => X.role('magier') >= 2,
    why: () => 'Mehrere Magier im Heer',
    t: () => 'Die Magier streiten über die Sterne. Funken fliegen, ein Zelt brennt.',
    o: [
      { n: 'Schlichten', d: () => 'Gib 1 Arkan ab: Magier +1 Angriff in der nächsten Schlacht (sie wetteifern).', ok: () => evStone('a').length > 0, go: () => (evPay('a'), evAll(evRole('magier'), 'atk', 1), 'Gemeinsam stärker: +1 Angriff.') },
      { n: 'Ausfechten lassen', d: () => 'Ein Magier-Regiment −20 % LP.', go: () => (evAdd(evPickU(evRole('magier')), 'hpP', -20), 'Einer verliert das Duell: −20 % LP.') }
    ]
  },
  schuetzenfest: {
    n: 'Schützenfest',
    when: 'any',
    need: X => X.role('schuetzen') >= 2,
    why: () => 'Schützen im Heer',
    t: () => 'Die Schützen wetten, wer den Apfel vom Pfahl schießt.',
    o: [
      { n: 'Preis stiften', d: () => 'Gib 1 Silber ab: Schützen +1 Angriff in der nächsten Schlacht.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), evAll(evRole('schuetzen'), 'atk', 1), 'Geschärfte Augen: +1 Angriff.') },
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
      { n: 'Neues Pulver', d: () => 'Gib 1 Pulver ab: Geschütze +1 Angriff in der nächsten Schlacht.', ok: () => evStone('p').length > 0, go: () => (evPay('p'), evAll(evRole('artillerie'), 'atk', 1), 'Trocken und scharf: +1 Angriff.') },
      { n: 'Trocknen', d: () => 'Geschütze −1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRole('artillerie'), 'ini', -1), 'Langsam nachgeladen: −1 Initiative.') }
    ]
  },
  drill: {
    n: 'Exerzieren',
    when: 'any',
    need: X => X.role('speere') + X.role('karree') + X.role('linie') >= 2,
    why: () => 'Linientruppen im Heer',
    t: () => 'Der Feldwebel will die Reihen schließen lassen, bis es sitzt.',
    o: [
      { n: 'Drillen', d: () => 'Linie, Speere und Karree +1 Rüstung, aber −1 Initiative in der nächsten Schlacht.', go: () => (['linie', 'speere', 'karree'].forEach(r => (evAll(evRole(r), 'arm', 1), evAll(evRole(r), 'ini', -1))), 'Schild an Schild: +1 Rüstung, −1 Initiative.') },
      { n: 'Ruhen', d: () => 'Alle +5 % LP.', go: () => (evAll(evRegs(), 'hpP', 5), 'Ausgeruht: +5 % LP.') }
    ]
  },
  horde: {
    n: 'Plünderzug',
    when: 'any',
    need: X => X.role('horde') + X.role('plaenkler') >= 2,
    why: () => 'Horden im Heer',
    t: () => 'Die Horden wollen ausschwärmen und die Gegend leerräumen.',
    o: [
      { n: 'Lass sie', d: () => '3 Rohstoffe, aber alle −1 Mut (Unordnung).', go: () => (evAll(evRegs(), 'ld', -1), `Beute: ${evGain(3)}. −1 Mut.`) },
      { n: 'Zügeln', d: () => 'Horden −1 Angriff in der nächsten Schlacht (sie sind beleidigt).', go: () => (evAll([...evRole('horde'), ...evRole('plaenkler')], 'atk', -1), 'Beleidigt: −1 Angriff.') }
    ]
  },
  flieger: {
    n: 'Augen am Himmel',
    when: 'any',
    need: X => X.role('flieger') + X.cls('fly') > 0,
    why: () => 'Flieger im Heer',
    t: () => 'Die Flieger kreisen über dem Lager des Gegners.',
    o: [
      { n: 'Auskundschaften', d: () => 'Alle Regimenter +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Ihr kennt seine Aufstellung: +1 Initiative.') },
      { n: 'Störangriff', d: () => 'Gegner −1 Mut, deine Flieger −10 % LP.', ok: () => evFoe().length > 0, go: () => (evAll(evFoe(), 'ld', -1), evAll([...evRole('flieger'), ...evCls('fly')], 'hpP', -10), 'Unruhe im Feindlager: −1 Mut. Flieger −10 % LP.') }
    ]
  },
  leichte: {
    n: 'Streifzug',
    when: 'any',
    need: X => X.role('leicht') >= 2,
    why: () => 'Leichte Reiter im Heer',
    t: () => 'Die leichten Reiter wollen dem Feind die Vorräte abschneiden.',
    o: [
      { n: 'Losschicken', d: () => 'Gegner −10 % LP, deine leichten Reiter −1 Initiative (müde).', ok: () => evFoe().length > 0, go: () => (evAll(evFoe(), 'hpP', -10), evAll(evRole('leicht'), 'ini', -1), 'Der Feind hungert: −10 % LP. Müde Reiter: −1 Initiative.') },
      { n: 'Beute holen', d: () => '2 Rohstoffe.', go: () => `Zurück mit: ${evGain(2)}.` }
    ]
  },
  fremde: {
    n: 'Misstrauen im Lager',
    when: 'any',
    need: X => X.foreign.length > 0,
    why: () => 'Fremde Regimenter im Heer',
    prep: E => (E.u = evPickU(evRegs().filter(u => U[u.t].fac !== S.fac)).uid),
    t: E => `Die eigenen Leute trauen den ${evUN(E.u)} nicht über den Weg. Es gibt Streit am Feuer.`,
    o: [
      { n: 'Gemeinsames Mahl', d: () => 'Gib 1 Rohstoff ab.', ok: () => evRawN() > 0, go: () => (evPayAny(1), 'Brot und Salz verbinden.') },
      { n: 'Getrennt lagern', d: E => `${evUN(E.u)} −1 Mut in der nächsten Schlacht.`, go: E => (evAdd(evU(E.u), 'ld', -1), `${evUN(E.u)} fühlen sich ausgestoßen: −1 Mut.`) }
    ]
  },
  selten: {
    n: 'Bewunderer',
    when: 'any',
    need: X => X.rare.length > 0,
    why: () => 'Seltene Einheit im Heer',
    prep: E => (E.u = evPickU(evRegs().filter(u => U[u.t].rare)).uid),
    t: E => `Von den ${evUN(E.u)} erzählt man sich im ganzen Land. Leute kommen, um sie zu sehen.`,
    o: [
      { n: 'Gaben annehmen', d: () => '1 Rohstoff der Güte 3.', go: () => `Geschenkt: ${evGain(1, null, 3)}.` },
      { n: 'Vorführen', d: E => `${evUN(E.u)} +1 Mut in der nächsten Schlacht.`, go: E => (evAdd(evU(E.u), 'ld', 1), 'Stolz geschwellt: +1 Mut.') }
    ]
  },
  /* Charaktere und Helden */
  barde: {
    n: 'Ein Barde',
    when: 'any',
    need: X => X.heroes.length > 0,
    why: X => CHR[X.heroes[0].c].n,
    prep: (E, X) => (E.c = X.heroes[0].c),
    t: E => `Ein Barde hat ein Lied über ${CHR[E.c].n} gedichtet und singt es jeden Abend.`,
    o: [
      { n: 'Zuhören', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Das Lied geht durch die Reihen: +1 Mut.') },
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
      { n: 'Schneller Schlag', d: () => 'Alle Regimenter +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Der Plan steht: +1 Initiative.') },
      { n: 'Feste Verteidigung', d: () => 'Alle Regimenter +1 Rüstung in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'arm', 1), 'Gräben und Pfähle: +1 Rüstung.') }
    ]
  },
  anselm: {
    n: 'Bruder Anselm pflegt',
    when: 'any',
    need: X => X.chars.some(ch => ch.c === 'wAN'),
    why: () => 'Bruder Anselm',
    t: () => 'Bruder Anselm geht mit seiner Schnabelmaske durch die Zelte.',
    o: [
      { n: 'Verbände anlegen', d: () => 'Alle Regimenter +10 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', 10), 'Geflickt und gesalbt: +10 % LP.') },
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
      { n: 'Aufnehmen', d: () => `Ein Regiment ${evTN(evBasic(S.fac, 'speere') || evBasic(S.fac))} kommt in die Reserve.`, go: () => `${evNewU(evBasic(S.fac, 'speere') || evBasic(S.fac))} marschieren unter Miras Banner.` },
      { n: 'Ein Trinkspruch', d: () => 'Alle +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Auf die Gefallenen: +1 Mut.') }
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
      { n: 'Hineinsehen', d: () => 'Alle Regimenter +1 Initiative, aber −1 Mut (nicht alles gefällt dir).', go: () => (evAll(evRegs(), 'ini', 1), evAll(evRegs(), 'ld', -1), 'Du weißt, was kommt: +1 Initiative, −1 Mut.') },
      { n: 'Dem Feind zeigen', d: () => 'Gegner −1 Mut.', go: () => (evAll(evFoe(), 'ld', -1), 'Ein Bote trägt den Spiegel ins Feindlager: −1 Mut.') }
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
      { n: 'Kaelen lassen', d: () => 'Kaelens Regiment +2 Angriff in der nächsten Schlacht (er ist in Wut).', go: () => (evAdd(S.units.find(u => u.ch && u.ch.c === 'wKA'), 'atk', 2), 'Kaelen schweigt – und schärft die Klinge: +2 Angriff.') }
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
      { n: 'Springen', d: () => 'Alle +1 Angriff, aber −5 % LP (Brandwunden).', go: () => (evAll(evRegs(), 'atk', 1), evAll(evRegs(), 'hpP', -5), 'Durch die Flammen: +1 Angriff, −5 % LP.') },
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
    t: E => `Ein Hauptmann der ${evUN(E.u)} schmiedet Ränke gegen dich. Du hast Beweise.`,
    o: [
      { n: 'Exempel statuieren', d: () => 'Alle +1 Mut (Furcht ist auch Disziplin), das Regiment −10 % LP.', go: E => (evAll(evRegs(), 'ld', 1), evAdd(evU(E.u), 'hpP', -10), 'Die Botschaft ist angekommen: +1 Mut.') },
      { n: 'Ihn benutzen', d: () => 'Er spioniert beim Feind: Gegner −1 Initiative.', ok: () => evFoe().length > 0, go: () => (evAll(evFoe(), 'ini', -1), 'Falsche Befehle im Feindlager: −1 Initiative.') }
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
      { n: 'Groll eintragen', d: () => 'Alle +1 Angriff in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'atk', 1), 'Mit Tinte und Blut: +1 Angriff.') },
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
      { n: 'Anheizen', d: () => 'Alle +1 Angriff, −1 Rüstung in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'atk', 1), evAll(evRegs(), 'arm', -1), 'WAAAGH! +1 Angriff, −1 Rüstung.') },
      { n: 'Prügelei', d: () => 'Das stärkste Regiment +1 Mut (es hat gewonnen), ein anderes −10 % LP.', ok: X => evRegs().length > 1, go: () => { const L = evRegs().sort((a, b) => evVal(b) - evVal(a)); evAdd(L[0], 'ld', 1); evAdd(L[L.length - 1], 'hpP', -10); return `${U[L[0].t].n} haben die Prügelei gewonnen.`; } }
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
      { n: 'Den Zeichen folgen', d: () => 'Alle +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Die Sterne stehen günstig: +1 Initiative.') },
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
      { n: 'Annehmen', d: () => 'Halb und halb: alle +1 Mut – oder alle −1 Mut.', go: () => (pct(0.5) ? (evAll(evRegs(), 'ld', 1), 'Der Ritter kniet nieder: +1 Mut.') : (evAll(evRegs(), 'ld', -1), 'Der Ritter entkommt verwundet, die Klinge bleibt – aber die Truppe zweifelt: −1 Mut.')) },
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
      { n: 'Ignorieren', d: () => 'Alle Regimenter −1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', -1), 'Niemand schläft: −1 Mut.') }
    ]
  },
  horn: {
    n: 'Das Horn ruft',
    when: 'any',
    need: () => !!evGearAny('xHO'),
    why: () => 'Horn der Ahnen',
    t: () => 'Um Mitternacht tönt das Horn der Ahnen von selbst. Ferne Stimmen antworten.',
    o: [
      { n: 'Lauschen', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Die Ahnen ziehen mit: +1 Mut.') },
      { n: 'Antworten', d: () => 'Ein Geist-Stein.', go: () => `Am Morgen liegt im Gras: ${evGain(1, 'G')}.` }
    ]
  },
  banner: {
    n: 'Fahnenweihe',
    when: 'any',
    need: X => X.gear.some(g => g.sl === 'b' && g.o && g.o.uid),
    why: () => 'Banner im Heer',
    prep: E => (E.u = (S.units.find(u => u.eq && u.eq.b && u.eq.b.r) || {}).uid),
    t: E => `Ein Priester will das Banner der ${evUN(E.u)} weihen.`,
    o: [
      { n: 'Weihen lassen', d: () => 'Gib 1 Silber ab: das Regiment +2 Mut in der nächsten Schlacht.', ok: () => evStone('s').length > 0, go: E => (evPay('s'), evAdd(evU(E.u), 'ld', 2), 'Das Banner leuchtet: +2 Mut.') },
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
      { n: 'Bannen', d: () => 'Alle +1 Mut (die Unruhe legt sich).', go: () => (evAll(evRegs(), 'ld', 1), 'Das Summen verstummt: +1 Mut.') }
    ]
  },
  diebe: {
    n: 'Diebe im Lager',
    when: 'any',
    need: X => X.relS.length > 0 || X.gear.some(g => g.q >= 4),
    why: () => 'Kostbarkeiten im Tross',
    t: () => 'Schatten huschen zwischen den Wagen. Jemand hat es auf eure Schätze abgesehen.',
    o: [
      { n: 'Wachen verdoppeln', d: () => 'Alle Regimenter −1 Initiative in der nächsten Schlacht (übermüdet).', go: () => (evAll(evRegs(), 'ini', -1), 'Niemand kommt durch, aber alle sind müde: −1 Initiative.') },
      {
        n: 'Falle stellen',
        d: () => 'Halb und halb: die Diebe lassen 2 Rohstoffe zurück – oder sie nehmen einen Gegenstand aus dem Lager mit.',
        go: () => {
          if (pct(0.5)) return `Gefasst! Ihr Diebesgut: ${evGain(2)}.`;
          const i = S.stash.findIndex(s => s.type === 'rel');
          if (i < 0) return 'Die Diebe finden nichts und fliehen.';
          const n = RELI[S.stash[i].r].n;
          S.stash.splice(i, 1);
          return `Die Diebe entkommen – mit ${n}.`;
        }
      }
    ]
  }
});
