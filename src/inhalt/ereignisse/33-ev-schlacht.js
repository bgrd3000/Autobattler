/* Autobattler · Ereignis-Karten: was in der letzten Schlacht geschah (Florens, 11.12., 16:42). Doc: claude/ereignisse-schlacht.md
   Auslöser ist das Bild der letzten Schlacht X.bat (33-ev-schlachtbild.js): aufgeriebene, geflohene, untätige Regimenter,
   ein Regiment mit vielen Vernichtungen, gestürzte Helden beider Seiten, erschlagene Ungeheuer, Magie des Feindes,
   teure, knappe und makellose Siege, Schlachten bis in die Dämmerung.
   Regimenter, um die es geht, legt prep in E fest (E.u = Nummer), damit Text und Wirkung zum selben Regiment passen.
   Aufbau einer Karte: siehe 33-events.js. */

/* Hilfen: Regiment eines Charakters (Kürzel c), Fernkämpfer im Heer, Text „gegen die Orks“ */
const sbChU = c => S.units.find(u => u.ch && u.ch.c === c) || null,
  sbRng = () => evRegs().filter(u => isRanged(u.t)),
  sbGegen = f => (FAC[f] ? prVolk('gegen', f) : 'gegen den Feind'),
  sbIds = L => L.filter(Boolean).map(u => u.uid),
  sbUs = ids => (ids || []).map(evU).filter(Boolean);

Object.assign(EVT, {
  sbGefallen: {
    n: 'Bis auf den letzten Mann',
    when: 'any',
    need: X => !!X.bat && X.bat.dead.length > 0,
    ok: X => !!X.bat && X.bat.dead.length > 0,
    why: X => `aufgerieben ${sbGegen(X.bat.fac)}`,
    prep: (E, X) => (E.u = evPickU(X.bat.dead).uid),
    t: E => `${gross(evDer(E.u))} ${evV(E.u, 'wurde', 'wurden')} in der letzten Schlacht aufgerieben. Aus dem Tross rücken Rekruten in die Lücken, die Namen der Toten noch auf den Lippen.`,
    o: [
      { n: 'Ehrenvoll bestatten', d: E => `Gib 1 Stein ab (Grabsteine): ${ewD.calm([evU(E.u)])}.`, ok: () => evStone('t').length > 0, go: E => (evPay('t'), ew.calm([evU(E.u)]), 'Die Neuen schwören an den Gräbern, nicht zu weichen.') },
      { n: 'Rache schwören', d: E => `${ewD.big([evU(E.u)], 'atk', 3)}, aber −2 Rüstung (blind vor Wut).`, go: E => (ew.big([evU(E.u)], 'atk', 3), ew.big([evU(E.u)], 'arm', -2), 'Sie schärfen die Klingen bis tief in die Nacht.') },
      { n: 'Die Habe verteilen', d: E => `2 Rohstoffe aus dem Nachlass; die Rekruten sind ungeübt: ${ewD.wnd([evU(E.u)], 20)}.`, go: E => (ew.wnd([evU(E.u)], 20), `Aus den Bündeln der Gefallenen: ${evGain(2)}.`) }
    ]
  },
  sbFlucht: {
    n: 'Feiglinge in den Reihen',
    when: 'any',
    need: X => !!X.bat && X.bat.fled.length > 0,
    ok: X => !!X.bat && X.bat.fled.length > 0,
    why: X => `Flucht ${sbGegen(X.bat.fac)}`,
    prep: (E, X) => (E.u = evPickU(X.bat.fled).uid),
    t: E => `${gross(evDer(E.u))} ${evV(E.u, 'ist', 'sind')} in der letzten Schlacht geflohen. Das Heer wartet, was du tust.`,
    o: [
      { n: 'Dezimieren', d: E => `Jeder Zehnte fällt durchs Los: ${ewD.wnd([evU(E.u)], 25)}, dafür ${ewD.calm([evU(E.u)], 'die Übrigen')}.`, go: E => (ew.wnd([evU(E.u)], 25), ew.calm([evU(E.u)]), 'Das Los fällt. Die Übrigen werden nie wieder laufen.') },
      { n: 'In die erste Reihe', d: E => `Wiedergutmachung: ${ewD.big([evU(E.u)], 'atk', 3)} und +3 Initiative.`, go: E => (ew.big([evU(E.u)], 'atk', 3), ew.big([evU(E.u)], 'ini', 3), `${gross(evDer(E.u))} ${evV(E.u, 'will', 'wollen')} die Schande abwaschen.`) },
      { n: 'Vergeben', d: () => 'Nichts geschieht.', go: () => 'Jeder läuft einmal. Hoffentlich nur einmal.' }
    ]
  },
  sbSchlaechter: {
    n: 'Ein Regiment macht von sich reden',
    when: 'any',
    need: X => !!X.bat && !!X.bat.top,
    ok: X => !!X.bat && !!X.bat.top,
    why: X => `${X.bat.topKl} Regimenter vernichtet`,
    prep: (E, X) => ((E.u = X.bat.top.uid), (E.k = X.bat.topKl)),
    t: E => `${gross(evDer(E.u))} ${evV(E.u, 'hat', 'haben')} in der letzten Schlacht ${E.k} feindliche Regimenter vernichtet. Am Feuer will jeder neben ${evEs(E.u, 'd')} sitzen.`,
    o: [
      { n: 'Den Ruhm feiern', d: E => ewD.fear([evU(E.u)]), go: E => (ew.fear([evU(E.u)]), 'Ihr Name eilt dem Heer voraus.') },
      { n: 'Als Vorbild vorführen', d: E => ewD.big(ewLow(evRegs().filter(u => u.uid !== E.u), 3), 'ld', 3), ok: E => evRegs().some(u => u.uid !== E.u), go: E => (ew.big(ewLow(evRegs().filter(u => u.uid !== E.u), 3), 'ld', 3), 'Die Jungen wollen es ihnen gleichtun.') },
      { n: 'Die Beute teilen', d: () => '2 Rohstoffe der Güte 2.', go: () => `Aus der Beute: ${evGain(2, null, 2)}.` }
    ]
  },
  sbHeldenlied: {
    n: 'Das Lied vom Helden',
    when: 'any',
    need: X => !!X.bat && !!X.bat.champ && X.bat.champ.kl >= 2,
    ok: X => !!X.bat && !!X.bat.champ && !!sbChU(X.bat.champ.ch),
    why: X => `${gross(chFall(X.bat.champ.ch, 'n'))} in der Schlacht`,
    prep: (E, X) => ((E.c = X.bat.champ.ch), (E.k = X.bat.champ.kl), (E.u = (sbChU(E.c) || {}).uid)),
    t: E => `${gross(chFall(E.c, 'n'))} stand in vorderster Reihe. ${E.k} feindliche Regimenter fielen vor ${evDer(E.u, 'd')}. Ein Spielmann sucht schon nach Reimen.`,
    o: [
      { n: 'Das Lied singen lassen', d: () => ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ld', 3), 'Das ganze Lager singt mit.') },
      { n: 'Eine Klinge schmieden', d: E => `Gib 1 Eisen ab: ${ewD.big([evU(E.u)], 'atk', 3)}.`, ok: () => evStone('e').length > 0, go: E => (evPay('e'), ew.big([evU(E.u)], 'atk', 3), 'Die Klinge glänzt im Feuer.') },
      { n: 'Bescheiden bleiben', d: E => `Statt Ehren: Übung mit dem eigenen Regiment – ${ewD.big([evU(E.u)], 'ini', 3)}.`, go: E => (ew.big([evU(E.u)], 'ini', 3), 'Ruhm vergeht, Übung bleibt.') }
    ]
  },
  sbHeldWunde: {
    n: 'Der Held ist gestürzt',
    when: 'any',
    need: X => !!X.bat && X.bat.myFall.length > 0,
    ok: X => !!X.bat && X.bat.myFall.some(o => sbChU(o.c)),
    why: X => `${gross(chFall(X.bat.myFall[0].c, 'n'))} gestürzt`,
    prep: (E, X) => {
      const f = X.bat.myFall.find(o => sbChU(o.c));
      E.c = f.c;
      E.by = U[f.by] ? f.by : '';
      E.u = sbChU(f.c).uid;
    },
    t: E => `In der letzten Schlacht stürzte ${chFall(E.c, 'n')}${E.by ? ` – niedergestreckt ${prU('von', E.by, 'd', 1)} des Feindes` : ''}. Die Wunde ist tief, doch der Held lebt.`,
    o: [
      { n: 'Kräuter auflegen', d: () => 'Gib 1 Kräuter ab – die Wunde heilt.', ok: () => evStone('u').length > 0, go: () => (evPay('u'), 'Am Morgen steht der Held wieder.') },
      { n: 'Verbunden in die Schlacht', d: E => ewD.wnd([evU(E.u)], 20), go: E => (ew.wnd([evU(E.u)], 20), 'Die Wunde wird fest verbunden – weiter geht es.') },
      { n: 'Rache schwören', d: E => `${ewD.big([evU(E.u)], 'atk', 3)}, aber ${ewD.wnd([evU(E.u)], 20)}.`, go: E => (ew.big([evU(E.u)], 'atk', 3), ew.wnd([evU(E.u)], 20), 'Wer diesen Schlag geführt hat, wird es bereuen.') }
    ]
  },
  sbFeindheld: {
    n: 'Der feindliche Champion',
    when: 'win',
    need: X => !!X.bat && X.bat.foeFall.length > 0,
    ok: X => !!X.bat && X.bat.foeFall.length > 0,
    why: X => `${gross(chFall(X.bat.foeFall[0].c, 'n'))} des Feindes gefallen`,
    prep: (E, X) => (E.c = X.bat.foeFall[0].c),
    t: E => `${gross(chFall(E.c, 'n'))} des Feindes liegt auf dem Feld. Rüstung und Waffen sind noch an ihm.`,
    o: [
      { n: 'Die Ausrüstung nehmen', d: () => 'Ein Gegenstand (Güte 2).', go: () => `Vom Champion: ${evGiveRel(evRel('', 2), 2)}.` },
      { n: 'Den Helm aufspießen', d: () => ewD.fear(ewTop(evRegs(), 2)), go: () => (ew.fear(ewTop(evRegs(), 2)), 'Der Helm wird vorangetragen.') },
      { n: 'Mit Ehren bestatten', d: () => `Der Feind achtet euch – und zögert: ${ewD.big(evFoe(), 'ini', -3, 'seine Regimenter')}.`, ok: () => evFoe().length > 0, go: () => (ew.big(evFoe(), 'ini', -3), 'Selbst seine Feinde haben ihn geehrt, heißt es drüben.') }
    ]
  },
  sbKadaver: {
    n: 'Der Kadaver',
    when: 'win',
    need: X => !!X.bat && X.bat.foeBig.length > 0,
    ok: X => !!X.bat && X.bat.foeBig.length > 0,
    why: X => `${evTN(X.bat.foeBig[0].t)} erschlagen`,
    prep: (E, X) => {
      const o = X.bat.foeBig.find(f => f.by != null && evU(f.by)) || X.bat.foeBig[0];
      E.t = o.t;
      E.by = o.by != null && evU(o.by) ? o.by : null;
    },
    t: E => `Auf dem Schlachtfeld liegt, was von ${uFall(E.t, 'd', 1)} übrig ist${E.by ? ` – erschlagen ${evPr('von', E.by)}` : ''}. Die Krähen trauen sich noch nicht heran.`,
    o: [
      { n: 'Ausschlachten', d: () => '2 Knochen und 1 Leder (Güte 2).', go: () => `Zerlegt: ${evGain(2, 'c', 2)} und ${evGain(1, 'l', 2)}.` },
      /* mit bekanntem Bezwinger: er trägt die Trophäe und verbreitet Furcht; sonst Talismane für die Besten */
      { n: 'Zähne als Trophäe', d: E => (E.by ? ewD.fear([evU(E.by)]) : ewD.calm(ewTop(evRegs(), 3))), go: E => (E.by ? (ew.fear([evU(E.by)]), 'Die Bezwinger tragen die Zähne an den Helmen.') : (ew.calm(ewTop(evRegs(), 3)), 'Jeder will einen Zahn am Gürtel.')) },
      { n: 'Das Herz verbrennen', d: () => 'Nur mit Magier: ein Element-Stein (Güte 2).', ok: () => evRole('magier').length > 0, go: () => `Aus der Asche: ${evGain(1, evElK(), 2)}.` }
    ]
  },
  sbPyrrhus: {
    n: 'Teuer erkaufter Sieg',
    when: 'win',
    need: X => !!X.bat && X.bat.bloody,
    ok: X => !!X.bat,
    why: X => `${Math.round(X.bat.share * 100)} % Verluste`,
    t: () => 'Das Feld ist gewonnen, aber das Lazarett quillt über. Die Feldscher bitten um alles, was heilt.',
    o: [
      { n: 'Ein Lazarett', d: () => 'Gib 2 Kräuter ab – alle werden versorgt.', ok: () => evStone('u').length >= 2, go: () => (evPay('u', 2), 'Die Feldscher arbeiten die Nacht durch.') },
      { n: 'Weiterziehen', d: () => ewD.wnd(ewLow(evRegs(), 3), 25), go: () => (ew.wnd(ewLow(evRegs(), 3), 25), 'Die Verwundeten humpeln hinterher.') },
      { n: 'Die Toten plündern', d: () => `2 Rohstoffe; die Truppe ist erschöpft: ${ewD.big(evRegs(), 'ini', -3, 'alle Regimenter')}.`, go: () => (ew.big(evRegs(), 'ini', -3), `Vom Feld: ${evGain(2)}.`) }
    ]
  },
  sbMakellos: {
    n: 'Ein makelloser Sieg',
    when: 'win',
    need: X => !!X.bat && X.bat.flawless,
    ok: X => !!X.bat,
    why: () => 'kein Regiment verloren, keins geflohen',
    t: () => 'Kein Regiment fiel, keins wich. Das Heer hält sich für unbesiegbar.',
    o: [
      { n: 'Ein Siegesfest', d: () => `${ewD.big(evRegs(), 'atk', 3, 'Alle Regimenter')}, aber −2 Rüstung (übermütig).`, go: () => (ew.big(evRegs(), 'atk', 3), ew.big(evRegs(), 'arm', -2), 'Man feiert bis zum Morgengrauen.') },
      { n: 'Wachsam bleiben', d: () => 'Nichts geschieht.', go: () => 'Hochmut kommt vor dem Fall.' },
      { n: 'Den Sieg verkünden', d: () => ewD.route('four'), go: () => (ew.route('four'), 'Boten tragen die Nachricht in alle Richtungen – und bringen Kunde von den Wegen.') }
    ]
  },
  sbVersprengt: {
    n: 'Versprengte',
    when: 'loss',
    need: X => !!X.bat && X.bat.fled.length >= 2,
    ok: X => !!X.bat && X.bat.fled.length > 0,
    why: X => `${X.bat.fled.length} Regimenter geflohen`,
    prep: (E, X) => (E.L = sbIds(X.bat.fled)),
    t: () => 'Nach der Niederlage irren Versprengte durch die Wälder. Manche finden zurück, manche nicht.',
    o: [
      { n: 'Suchtrupps ausschicken', d: E => `Nur mit Reiterei: ${ewD.calm(sbUs(E.L))} (beschämt zurück).`, ok: () => evRole('reiter').length + evRole('leicht').length > 0, go: E => (ew.calm(sbUs(E.L)), 'Die Reiter bringen sie zurück.') },
      { n: 'Ein Sammelfeuer', d: () => 'Gib 1 Holz ab – alle finden heim.', ok: () => evStone('h').length > 0, go: () => (evPay('h'), 'Das Feuer brennt weithin sichtbar.') },
      { n: 'Zurücklassen', d: E => ewD.wnd(sbUs(E.L), 25), go: E => (ew.wnd(sbUs(E.L), 25), 'Das Heer zieht ohne sie weiter.') }
    ]
  },
  sbMuessig: {
    n: 'Müßige Klingen',
    when: 'any',
    need: X => !!X.bat && X.bat.idle.length >= 2,
    ok: X => !!X.bat && X.bat.idle.length > 0,
    why: X => `${X.bat.idle.length} Regimenter ohne Kampf`,
    prep: (E, X) => (E.L = sbIds(X.bat.idle)),
    t: E => `${E.L.length} Regimenter haben in der letzten Schlacht keinen einzigen Streich geführt. Sie murren über die anderen, die den Ruhm einstreichen.`,
    o: [
      { n: 'Nach vorn stellen', d: E => ewD.big(sbUs(E.L), 'ini', 3), go: E => (ew.big(sbUs(E.L), 'ini', 3), 'Diesmal wollen sie die Ersten sein.') },
      { n: 'Hart drillen', d: E => `${ewD.big(sbUs(E.L), 'atk', 3)}; die Übung kostet Kraft: −2 Rüstung.`, go: E => (ew.big(sbUs(E.L), 'atk', 3), ew.big(sbUs(E.L), 'arm', -2), 'Der Exerzierplatz staubt bis zum Abend.') },
      { n: 'Murren lassen', d: () => 'Nichts geschieht.', go: () => 'Wer wartet, lebt länger.' }
    ]
  },
  sbKoecher: {
    n: 'Leere Köcher',
    when: 'any',
    need: X => !!X.bat && X.bat.rngShare >= 0.5 && sbRng().length > 0,
    ok: X => !!X.bat && sbRng().length > 0,
    why: X => `${Math.round(X.bat.rngShare * 100)} % des Schadens aus der Ferne`,
    t: () => 'Die Schützen haben die Schlacht getragen – und jeden Pfeil, jeden Bolzen verschossen.',
    o: [
      { n: 'Neue Schäfte schnitzen', d: () => 'Gib 1 Holz ab – die Köcher sind voll.', ok: () => evStone('h').length > 0, go: () => (evPay('h'), 'Die Pfeilmacher schnitzen bis tief in die Nacht.') },
      { n: 'Auf dem Feld aufsammeln', d: () => ewD.big(sbRng(), 'ini', -3, 'Die Schützen'), go: () => (ew.big(sbRng(), 'ini', -3), 'Sie suchen bis zum Morgen zwischen den Toten.') },
      { n: 'Mit halben Köchern', d: () => ewD.big(sbRng(), 'atk', -3, 'Die Schützen'), go: () => (ew.big(sbRng(), 'atk', -3), 'Jeder Schuss muss sitzen.') }
    ]
  },
  sbDaemmerung: {
    n: 'Bis in die Dämmerung',
    when: 'any',
    need: X => !!X.bat && X.bat.to,
    ok: X => !!X.bat,
    why: () => 'Schlacht bis zur Dunkelheit',
    t: () => 'Die Schlacht zog sich bis in die Dunkelheit. Keiner hat geschlafen, und Nebel steigt aus den Senken.',
    o: [
      { n: 'Im Nebel marschieren', d: () => `Ihr nutzt die Deckung: ${ewD.wx('nebel')}.`, go: () => (ew.wx('nebel'), 'Lautlos zieht das Heer durch den Nebel.') },
      { n: 'Ausschlafen', d: () => ewD.big(evFoe(), 'ini', 3, 'Der Feind'), ok: () => evFoe().length > 0, go: () => (ew.big(evFoe(), 'ini', 3), 'Ihr schlaft, der Feind nicht.') },
      { n: 'Wachen verdoppeln', d: () => ewD.big(evRegs(), 'ini', -3, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ini', -3), 'Müde, aber sicher.') }
    ]
  },
  sbNachhall: {
    n: 'Nachhall der Magie',
    when: 'any',
    need: X => !!X.bat && X.bat.foeEl.length > 0,
    ok: X => !!X.bat && X.bat.foeEl.length > 0,
    why: X => `Element ${RES[X.bat.foeEl[0]].n} beim Feind`,
    prep: (E, X) => (E.k = X.bat.foeEl[rnd(X.bat.foeEl.length)]),
    t: E => `Der Feind kämpfte mit der Kraft des Elements ${RES[E.k].n}. Wo seine Zauber einschlugen, glimmen noch Splitter im Boden.`,
    o: [
      { n: 'Splitter sammeln', d: E => `Ein Element-Stein (${RES[E.k].n}).`, go: E => `Gesammelt: ${evGain(1, E.k)}.` },
      { n: 'Einen Bannkreis ziehen', d: () => `Nur mit Magier: ${ewD.big(evFoe(), 'atk', -3, 'der Feind')}.`, ok: () => evRole('magier').length > 0 && evFoe().length > 0, go: () => (ew.big(evFoe(), 'atk', -3), 'Die Zeichen im Boden halten.') }
    ]
  },
  sbSeidenfaden: {
    n: 'Am seidenen Faden',
    when: 'win',
    need: X => !!X.bat && X.bat.close,
    ok: X => !!X.bat,
    why: () => 'Heer fast gebrochen',
    t: () => 'Der Sieg hing an einem Faden – noch ein Augenblick, und das Heer wäre gebrochen. Das wissen alle.',
    o: [
      { n: 'Die Standhaften ehren', d: () => ewD.calm(ewTop(evRegs(), 3)), go: () => (ew.calm(ewTop(evRegs(), 3)), 'Die Besten bekommen Bänder an die Fahnen.') },
      { n: 'Einen Schwur ablegen', d: () => ewD.big(evRegs(), 'ld', 3, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'ld', 3), 'Nie wieder so knapp.') },
      { n: 'Schweigen', d: () => 'Nichts geschieht.', go: () => 'Man spricht nicht darüber.' }
    ]
  }
});
