/* Autobattler · Ereignis-Karten: das Schlachtfeld, an dem das Heer lagert – Gelände (Sumpf, Dorf, Ruinen, Fluss …),
   Landschaft (Winter, Wüste, Herbst …), Wetter und besondere Orte (nach dem Namen der Karte).
   Aufbau einer Karte: siehe 33-events.js. */
Object.assign(EVT, {
  friedhof: {
    n: 'Ruhelose Gräber',
    when: 'any',
    need: X => evName(X, /Friedhof|Grab|Gruft/),
    why: X => X.n,
    t: () => 'In der Nacht scharrt es unter den Grabsteinen. Die Wachen weigern sich, allein zu gehen.',
    o: [
      { n: 'Gräber weihen', d: () => `1 Silber: ${ewD.calm(evRegs(), 'alle Regimenter')}.`, ok: () => evStone('s').length > 0, go: () => (evPay('s'), ew.calm(evRegs()), 'Die Gräber sind still.') },
      { n: 'Die Toten befragen', d: () => `Nur mit Magier: 2 Knochen (Güte 2). Die Toten folgen euch: ${ewD.wx('nebel')}.`, ok: () => evRole('magier').length > 0, go: () => (ew.wx('nebel'), `Aus den Gräbern: ${evGain(2, 'c', 2)}. Ein Leichentuch aus Nebel zieht mit dem Heer.`) },
      { n: 'Abseits lagern', d: () => 'Nichts geschieht.', go: () => 'Ihr lagert weit weg von den Steinen.' }
    ]
  },
  irrlichter: {
    n: 'Irrlichter im Moor',
    when: 'any',
    need: X => X.has('swamp'),
    why: () => 'Sumpf',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `Bläuliche Lichter tanzen über dem Sumpf. ${gross(evDer(E.u))} ${evV(E.u, 'will', 'wollen')} ihnen folgen.`,
    o: [
      { n: 'Folgen lassen', d: () => `Halb und halb: ein Geist-Stein – oder das Regiment versinkt halb im Moor (beginnt angeschlagen, −${EWQ.wnd} % LP).`, go: E => (pct(0.5) ? `Am Ende der Lichter liegt ${evGain(1, 'G')}.` : (ew.wnd([evU(E.u)]), `${gross(evDer(E.u))} ${evV(E.u, 'kommt', 'kommen')} schlammverschmiert zurück.`)) },
      { n: 'Zurückhalten', d: () => 'Nichts geschieht.', go: () => 'Die Lichter verlöschen im Nebel.' }
    ]
  },
  dorf: {
    n: 'Dorfbewohner',
    when: 'any',
    need: X => X.has('village'),
    why: () => 'Dorf am Schlachtfeld',
    t: () => 'Die Dorfleute beäugen das Heer misstrauisch. Der Schulze bittet um ein Wort.',
    o: [
      { n: 'Palisaden kaufen', d: () => `1 Silber: die Dorfzimmerer bauen mit – ${ewD.terr('fort', 'me')}.`, ok: () => evStone('s').length > 0, go: () => (evPay('s'), ew.terr('fort', 'me'), 'Die Zimmerleute schlagen Pfähle vor eure Linie.') },
      { n: 'Rekruten ausheben', d: () => `Ein Regiment ${evBasic(S.fac) ? evTN(evBasic(S.fac)) : ''}. Das Dorf verrät euch an den Feind: ${ewD.terr('fort', 'foe')}.`, ok: () => !!evBasic(S.fac), go: () => (ew.terr('fort', 'foe'), `${evNewU(evBasic(S.fac))} in der Reserve. Ein Bote des Dorfs reitet zum Feind.`) },
      { n: 'Requirieren', d: () => `2 Rohstoffe. Die Bauern warnen den Feind: ${ewD.big(evFoe(), 'ini', 3, 'seine Regimenter')}.`, go: () => (ew.big(evFoe(), 'ini', 3), `Beschlagnahmt: ${evGain(2)}. Der Feind ist gewarnt.`) }
    ]
  },
  glut: {
    n: 'Glut im Boden',
    when: 'any',
    need: X => evMapHas(X, 'lava', 'ash'),
    why: () => 'Lava und Asche',
    t: () => 'Zwischen den Steinen glüht es noch. Die Schmiede im Tross reiben sich die Hände.',
    o: [
      {
        n: 'An der Lava schmieden',
        d: () => (evSmithT() ? `${RELI[evSmithT().e.r].n} wird um eine Güte besser – ohne Kosten.` : 'Keine Waffe oder Rüstung angelegt.'),
        ok: () => !!evSmithT(),
        go: () => {
          const T = evSmithT();
          T.e.q = (T.e.q || 2) + 1;
          return `In der Glut gehärtet: ${RELI[T.e.r].n} ist jetzt Güte ${T.e.q}.`;
        }
      },
      { n: 'Glutsteine sammeln', d: () => 'Ein Feuer-Stein (Güte 2).', go: () => `Gesammelt: ${evGain(1, 'F', 2)}.` }
    ]
  },
  frost: {
    n: 'Bitterer Frost',
    when: 'any',
    need: X => X.bio === 'winter' || X.wx === 'frost',
    why: X => (X.wx === 'frost' ? 'Frost' : 'Winterland'),
    t: () => 'Der Atem gefriert in den Bärten. Ohne Feuer wird die Nacht lang.',
    o: [
      { n: 'Feuer machen', d: () => 'Gib 2 Holz ab.', ok: () => evStone('h').length >= 2, go: () => (evPay('h', 2), 'Die Feuer brennen die ganze Nacht.') },
      { n: 'Zusammenrücken', d: () => `Der Frost bleibt: ${ewD.wx('frost')}; alle Regimenter −2 Initiative (steife Glieder).`, go: () => (ew.wx('frost'), ew.big(evRegs(), 'ini', -2), 'Steif vor Kälte ziehen sie weiter.') }
    ]
  },
  durst: {
    n: 'Durst',
    when: 'any',
    need: X => X.bio === 'wueste' || X.bio === 'steppe',
    why: X => (X.bio === 'wueste' ? 'Wüste' : 'Steppe'),
    t: () => 'Die Brunnen sind versandet. Die Schläuche hängen schlaff.',
    o: [
      { n: 'Schläuche nähen', d: () => 'Gib 1 Leder ab – Wasser für alle.', ok: () => evStone('l').length > 0, go: () => (evPay('l'), 'Genug Wasser bis zur Schlacht.') },
      { n: 'Durchhalten', d: () => ewD.wnd(evRegs(), 20, 'Alle Regimenter'), go: () => (ew.wnd(evRegs(), 20), 'Ausgedörrt schleppen sie sich weiter.') }
    ]
  },
  ernte: {
    n: 'Erntezeit',
    when: 'any',
    need: X => X.bio === 'herbst' || X.has('fields'),
    why: X => (X.bio === 'herbst' ? 'Herbst' : 'Kornfelder'),
    t: () => 'Die Felder stehen reif. Zwischen den Ähren wachsen Heilkräuter.',
    o: [
      { n: 'Kräuter sammeln', d: () => '2 Kräuter.', go: () => `Gesammelt: ${evGain(2, 'u')}.` },
      { n: 'Ernte einbringen', d: () => ewD.big(evRegs(), 'hpP', 25, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'hpP', 25), 'Satt und kräftig.') }
    ]
  },
  ruinen: {
    n: 'In den Ruinen',
    when: 'any',
    need: X => evMapHas(X, 'ruins', 'rubble'),
    why: () => 'Ruinen',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `${gross(evDer(E.u))} ${evV(E.u, 'will', 'wollen')} die eingestürzten Gewölbe durchsuchen.`,
    o: [
      { n: 'Durchsuchen', d: () => `Halb und halb: ein Gegenstand (Güte 3) – oder ein Hinterhalt (das Regiment beginnt angeschlagen, −${EWQ.wnd} % LP).`, go: E => (pct(0.5) ? `Unter dem Schutt: ${evGiveRel(evRel('', 3), 3)}.` : (ew.wnd([evU(E.u)]), 'Hinterhalt im Gewölbe!')) },
      { n: 'Steine brechen', d: () => '2 Stein.', go: () => `Gebrochen: ${evGain(2, 't')}.` }
    ]
  },
  wild: {
    n: 'Wildfährte',
    when: 'any',
    need: X => X.has('forest') && X.role('leicht') + X.role('plaenkler') + X.role('schuetzen') > 0,
    why: () => 'Wald und Jäger im Heer',
    t: () => 'Spuren von Hirsch und Keiler führen in den Wald.',
    o: [
      { n: 'Jagen', d: () => '2 Leder.', go: () => `Erlegt: ${evGain(2, 'l')}.` },
      { n: 'Braten', d: () => ewD.big(evRegs(), 'hpP', 20, 'Alle Regimenter'), go: () => (ew.big(evRegs(), 'hpP', 20), 'Wildbret für alle.') }
    ]
  },
  fluss: {
    n: 'Schatz im Fluss',
    when: 'any',
    need: X => evMapHas(X, 'rivers', 'lakes'),
    why: () => 'Fluss und See',
    t: () => 'Im Wasser blinkt etwas zwischen den Steinen – vielleicht ein Opfer aus alter Zeit.',
    o: [
      { n: 'Tauchen', d: () => 'Halb und halb: ein Gegenstand (Güte 3) – oder nichts als nasse Kleider.', go: () => (pct(0.5) ? `Aus dem Wasser: ${evGiveRel(evRel('', 3), 3)}.` : 'Nur ein rostiger Kessel.') },
      { n: 'Fischen', d: () => 'Ein Wasser-Stein.', go: () => `Im Netz: ${evGain(1, 'I')}.` }
    ]
  },
  schrein: {
    n: 'Alter Schrein',
    when: 'any',
    need: X => evName(X, /Steinkreis|Schrein|Tempel|Weltenbaum|Kloster|Pyramide/),
    why: X => X.n,
    t: () => 'Ein verwitterter Schrein. Wer etwas opfert, dem wird gegeben – sagen die Alten.',
    o: [
      {
        n: 'Opfern',
        d: () => '2 Rohstoffe: der beste Element-Stein im Lager wird um eine Güte besser (sonst gibt es einen neuen).',
        ok: () => evRawN() >= 2,
        go: () => {
          evPayAny(2);
          const st = S.stash.filter(s => s.type === 'st' && RES[s.k].el).sort((a, b) => stQ(b) - stQ(a))[0];
          return st ? `Der Schrein glüht: ${evRaise(st.k)}.` : `Auf dem Altar liegt ${evGain(1, evElK(), 2)}.`;
        }
      },
      { n: 'Beten', d: () => `Der Schrein weist den Weg. ${ewD.route('site')}.`, go: () => (ew.route('site'), 'Im Traum sieht der Priester einen heiligen Ort.') }
    ]
  },
  drache: {
    n: 'Drachenfährte',
    when: 'any',
    need: X => evName(X, /Drache|Vulkan|Krater/),
    why: X => X.n,
    t: () => 'Gewaltige Klauenspuren im verbrannten Fels. Eine Schuppe so groß wie ein Schild.',
    o: [
      { n: 'Schuppe mitnehmen', d: () => `Ein Feuer-Stein der Güte 3 – doch das Tier holt sich Wachen: ${ewD.wnd(ewLow(evRegs(), 2), 50)}.`, go: () => (ew.wnd(ewLow(evRegs(), 2), 50), `Die Schuppe: ${evGain(1, 'F', 3)}. In der Nacht brüllt etwas über dem Lager.`) },
      { n: 'Leise weiterziehen', d: () => 'Nichts geschieht.', go: () => 'Ihr zieht in weitem Bogen vorbei.' }
    ]
  },
  kristall: {
    n: 'Kristalladern',
    when: 'any',
    need: X => evName(X, /Kristall|Steinbruch|Bergsturz|Schlucht|Klippe|Geröll/),
    why: X => X.n,
    t: () => 'Im Fels glitzern Adern. Mit Hacke und Geduld ließe sich etwas herausholen.',
    o: [
      { n: 'Schürfen', d: () => '1 Kristall und 1 Stein.', go: () => `Geschürft: ${evGain(1, 'k')} und ${evGain(1, 't')}.` },
      { n: 'Zwergenart', d: () => 'Nur mit Zwergen: 1 Kristall der Güte 4.', ok: () => S.fac === 'zw', go: () => `Die Zwerge finden ${evGain(1, 'k', 4)}.` }
    ]
  },
  nebel: {
    n: 'Nebel über dem Lager',
    when: 'any',
    need: X => X.wx === 'nebel' || evName(X, /Nebel/),
    why: () => 'Nebel',
    t: () => 'Der Nebel ist so dicht, dass man die eigenen Wachen nicht sieht.',
    o: [
      { n: 'Späher aussenden', d: () => `Die Späher führen euch auf die Anhöhe: ${ewD.terr('hill', 'me')}.`, go: () => (ew.terr('hill', 'me'), 'Die Späher kennen jeden Pfad.') },
      { n: 'Überfall wagen', d: () => `Halb und halb: alle Regimenter des Gegners beginnen angeschlagen (−20 % LP) – oder deine zwei schwächsten verirren sich (−${EWQ.wnd} % LP).`, ok: () => evFoe().length > 0, go: () => (pct(0.5) ? (ew.wnd(evFoe(), 20), 'Der Überfall gelingt!') : (ew.wnd(ewLow(evRegs(), 2)), 'Verirrt im Nebel.')) }
    ]
  },
  sturm: {
    n: 'Sturmnacht',
    when: 'any',
    need: X => (X.wx === 'sturm' || X.wx === 'regen') && X.cls('heavy') > 0,
    why: X => (X.wx === 'sturm' ? 'Sturm' : 'Regen'),
    t: () => 'Regen peitscht durch die Zelte. Rüstungen rosten, Sehnen werden schlaff.',
    o: [
      { n: 'Ölen', d: () => 'Gib 1 Leder ab.', ok: () => evStone('l').length > 0, go: () => (evPay('l'), 'Alles geölt und trocken.') },
      { n: 'Hoffen', d: () => ewD.big(evCls('heavy'), 'arm', -2, 'Schwere Truppen'), go: () => (ew.big(evCls('heavy'), 'arm', -2), 'Rost in den Gelenken.') }
    ]
  },
  aussicht: {
    n: 'Aussichtspunkt',
    when: 'any',
    need: X => X.has('hills') && evName(X, /Hochland|Grat|Pass|Hügel|Berg/),
    why: X => X.n,
    t: () => 'Vom Grat aus sieht man das Lager des Gegners wie auf einer Karte.',
    o: [
      { n: 'Ins Land blicken', d: () => `${ewD.route('four')}.`, go: () => (ew.route('four'), 'Von hier oben seht ihr weit ins Land.') },
      { n: 'Signalfeuer', d: () => `Der Gegner fühlt sich beobachtet: ${ewD.big(evFoe(), 'ini', -3, 'seine Regimenter')}.`, ok: () => evFoe().length > 0, go: () => (ew.big(evFoe(), 'ini', -3), 'Die Feuer brennen die ganze Nacht.') }
    ]
  },
  markt: {
    n: 'Markttag',
    when: 'any',
    need: X => evName(X, /Markt|Karawane|Königsweg|Kreuzweg|Oase/),
    why: X => X.n,
    ok: X => X.rawN >= 2,
    prep: E => (E.k = RK[rnd(RK.length)]),
    t: () => 'Händler aus allen Himmelsrichtungen bieten ihre Waren feil.',
    o: [
      { n: 'Feilschen', d: E => `2 Rohstoffe gegen 2 ${RES[E.k].n}.`, ok: () => evRawN() >= 2, go: E => (evPayAny(2), `Ertauscht: ${evGain(2, E.k)}.`) },
      { n: 'Seltenes kaufen', d: () => '4 Rohstoffe gegen einen Element-Stein der Güte 2.', ok: () => evRawN() >= 4, go: () => (evPayAny(4), `Gekauft: ${evGain(1, evElK(), 2)}.`) },
      { n: 'Nur schauen', d: () => 'Nichts geschieht.', go: () => 'Ihr bummelt über den Markt.' }
    ]
  },
  turm: {
    n: 'Verlassener Wachturm',
    when: 'any',
    need: X => evName(X, /Turm|Wacht|Feste|Mauer/),
    why: X => X.n,
    t: () => 'Im alten Turm hängt noch das Waffenlager der früheren Besatzung.',
    o: [
      { n: 'Plündern', d: () => 'Eine Waffe (Güte 2).', ok: () => !!evRel('w'), go: () => `Gefunden: ${evGiveRel(evRel('w', 2))}.` },
      { n: 'Besetzen', d: () => ewD.big(evRole('schuetzen'), 'atk', 3, 'Alle Schützen'), go: () => (ew.big(evRole('schuetzen'), 'atk', 3), 'Von oben trifft es sich besser.') }
    ]
  },
  gletscher: {
    n: 'Ewiges Eis',
    when: 'any',
    need: X => evName(X, /Gletscher|Schnee|Winter/),
    why: X => X.n,
    t: () => 'Im Eis eingeschlossen: ein Krieger aus alter Zeit, noch in voller Rüstung.',
    o: [
      { n: 'Freihacken', d: () => `Eine Rüstung (Güte 3), aber lange Arbeit in der Kälte: ${ewD.big(evRegs(), 'ini', -3, 'alle Regimenter')}.`, ok: () => !!evRel('r'), go: () => (ew.big(evRegs(), 'ini', -3), `Aus dem Eis: ${evGiveRel(evRel('r', 3), 3)}.`) },
      { n: 'Ruhen lassen', d: () => 'Ein Wasser-Stein (Güte 2) aus dem Schmelzwasser.', go: () => `Im Schmelzwasser: ${evGain(1, 'I', 2)}.` }
    ]
  },
  holzfaeller: {
    n: 'Holzfäller',
    when: 'any',
    need: X => evName(X, /Holzfäller|Bärenwald|Waldrand|Waldpass/),
    why: X => X.n,
    t: () => 'Die Holzfäller bieten euch an, was sie geschlagen haben – gegen Schutz vor Wölfen.',
    o: [
      { n: 'Schutz geben', d: () => '3 Holz.', go: () => `Gestapelt: ${evGain(3, 'h')}.` },
      { n: 'Wölfe jagen', d: () => `2 Leder; ein zufälliges Regiment beginnt angeschlagen (−${EWQ.wnd} % LP).`, ok: () => evRegs().length > 0, go: () => (ew.wnd([evPickU(evRegs())]), `Felle: ${evGain(2, 'l')}. Bisswunden.`) }
    ]
  },
  fischer: {
    n: 'Fischerdorf',
    when: 'any',
    need: X => evName(X, /Fischer|Delta|Ufer|Seenplatte|Mondsee/),
    why: X => X.n,
    t: () => 'Die Fischer erzählen von einer Insel, auf der nachts Lichter brennen.',
    o: [
      { n: 'Übersetzen', d: () => 'Halb und halb: ein Element-Stein der Güte 2 – oder eine Strömung kostet 1 Rohstoff.', go: () => (pct(0.5) ? `Auf der Insel: ${evGain(1, evElK(), 2)}.` : (evPayAny(1), 'Das Boot kentert, ein Sack geht unter.')) },
      { n: 'Boote mieten', d: () => `Die Fischer kennen die Wasserwege. ${ewD.route('four')}.`, go: () => (ew.route('four'), 'Die Fischer setzen euch über.') }
    ]
  },
  muehle: {
    n: 'Die alte Mühle',
    when: 'any',
    need: X => evName(X, /Mühle|Korn|Heckenland/),
    why: X => X.n,
    t: () => 'Der Müller klagt: Ein Mahlstein ist gesprungen, das Dorf hungert.',
    o: [
      { n: 'Helfen', d: () => `Gib 2 Stein ab. Das Dorf hilft zurück: ${ewD.terr('fort', 'me')}.`, ok: () => evStone('t').length >= 2, go: () => (evPay('t', 2), ew.terr('fort', 'me'), 'Die Mühle dreht sich wieder. Die Müller schlagen Pfähle für euch.') },
      { n: 'Mehl requirieren', d: () => `Alle Regimenter +20 % LP, aber das Dorf verflucht euch: ${ewD.wx('regen')}.`, go: () => (ew.big(evRegs(), 'hpP', 20), ew.wx('regen'), 'Volle Bäuche, schlechtes Gewissen.') }
    ]
  },
  koloss: {
    n: 'Der steinerne Riese',
    when: 'any',
    need: X => evName(X, /Koloss|Riese/),
    why: X => X.n,
    t: () => 'Zu Füßen des steinernen Riesen liegen Opfergaben – manche frisch.',
    o: [
      { n: 'Gaben nehmen', d: () => `2 Rohstoffe der Güte 2, aber das bringt Unglück: ${ewD.wx('sturm')}.`, go: () => (ew.wx('sturm'), `Genommen: ${evGain(2, null, 2)}. Der Himmel verfinstert sich.`) },
      { n: 'Gaben bringen', d: () => `Gib 1 Rohstoff ab. Der Riese wacht: ${ewD.big(evRegs(), 'arm', 2, 'alle Regimenter')}.`, ok: () => evRawN() > 0, go: () => (evPayAny(1), ew.big(evRegs(), 'arm', 2), 'Der Riese wacht über euch.') }
    ]
  }
});
