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
      { n: 'Gräber weihen', d: () => '1 Silber: alle Regimenter +1 Mut in der nächsten Schlacht.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), evAll(evRegs(), 'ld', 1), 'Die Gräber sind still: +1 Mut.') },
      { n: 'Die Toten befragen', d: () => 'Nur mit Magier: 2 Knochen (Güte 2), aber alle −1 Mut.', ok: () => evRole('magier').length > 0, go: () => (evAll(evRegs(), 'ld', -1), `Aus den Gräbern: ${evGain(2, 'c', 2)}. Die Truppe ist verstört: −1 Mut.`) },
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
    t: E => `Bläuliche Lichter tanzen über dem Sumpf. Die ${evUN(E.u)} wollen ihnen folgen.`,
    o: [
      { n: 'Folgen lassen', d: () => 'Halb und halb: ein Geist-Stein – oder das Regiment versinkt halb im Moor (−20 % LP).', go: E => (pct(0.5) ? `Am Ende der Lichter liegt ${evGain(1, 'G')}.` : (evAdd(evU(E.u), 'hpP', -20), `${evUN(E.u)} kommen schlammverschmiert zurück: −20 % LP.`)) },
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
      { n: 'Vorräte kaufen', d: () => '1 Silber: alle Regimenter +10 % LP in der nächsten Schlacht.', ok: () => evStone('s').length > 0, go: () => (evPay('s'), evAll(evRegs(), 'hpP', 10), 'Frisches Brot und Bier: +10 % LP.') },
      { n: 'Rekruten ausheben', d: () => `Ein Regiment ${evBasic(S.fac) ? evTN(evBasic(S.fac)) : ''}, aber alle −1 Mut (das Dorf murrt).`, ok: () => !!evBasic(S.fac), go: () => (evAll(evRegs(), 'ld', -1), `${evNewU(evBasic(S.fac))} in der Reserve. −1 Mut.`) },
      { n: 'Requirieren', d: () => '2 Rohstoffe, aber alle −1 Mut.', go: () => (evAll(evRegs(), 'ld', -1), `Beschlagnahmt: ${evGain(2)}. −1 Mut.`) }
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
      { n: 'Zusammenrücken', d: () => 'Alle Regimenter −1 Initiative in der nächsten Schlacht (steife Glieder).', go: () => (evAll(evRegs(), 'ini', -1), 'Steif vor Kälte: −1 Initiative.') }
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
      { n: 'Durchhalten', d: () => 'Alle Regimenter −10 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', -10), 'Ausgedörrt: −10 % LP.') }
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
      { n: 'Ernte einbringen', d: () => 'Alle Regimenter +10 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', 10), 'Satt und kräftig: +10 % LP.') }
    ]
  },
  ruinen: {
    n: 'In den Ruinen',
    when: 'any',
    need: X => evMapHas(X, 'ruins', 'rubble'),
    why: () => 'Ruinen',
    ok: X => X.regs.length > 0,
    prep: E => (E.u = evPickU(evRegs()).uid),
    t: E => `Die ${evUN(E.u)} wollen die eingestürzten Gewölbe durchsuchen.`,
    o: [
      { n: 'Durchsuchen', d: () => 'Halb und halb: ein Gegenstand (Güte 3) – oder ein Hinterhalt (das Regiment −20 % LP).', go: E => (pct(0.5) ? `Unter dem Schutt: ${evGiveRel(evRel(), 3)}.` : (evAdd(evU(E.u), 'hpP', -20), `Hinterhalt im Gewölbe! ${evUN(E.u)}: −20 % LP.`)) },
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
      { n: 'Braten', d: () => 'Alle Regimenter +10 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', 10), 'Wildbret für alle: +10 % LP.') }
    ]
  },
  fluss: {
    n: 'Schatz im Fluss',
    when: 'any',
    need: X => evMapHas(X, 'rivers', 'lakes'),
    why: () => 'Fluss und See',
    t: () => 'Im Wasser blinkt etwas zwischen den Steinen – vielleicht ein Opfer aus alter Zeit.',
    o: [
      { n: 'Tauchen', d: () => 'Halb und halb: ein Gegenstand (Güte 3) – oder nichts als nasse Kleider.', go: () => (pct(0.5) ? `Aus dem Wasser: ${evGiveRel(evRel(), 3)}.` : 'Nur ein rostiger Kessel.') },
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
      { n: 'Beten', d: () => 'Alle Regimenter +1 Mut in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ld', 1), 'Gestärkt im Glauben: +1 Mut.') }
    ]
  },
  drache: {
    n: 'Drachenfährte',
    when: 'any',
    need: X => evName(X, /Drache|Vulkan|Krater/),
    why: X => X.n,
    t: () => 'Gewaltige Klauenspuren im verbrannten Fels. Eine Schuppe so groß wie ein Schild.',
    o: [
      { n: 'Schuppe mitnehmen', d: () => 'Ein Feuer-Stein der Güte 3 – aber alle −1 Mut (das Tier ist nah).', go: () => (evAll(evRegs(), 'ld', -1), `Die Schuppe: ${evGain(1, 'F', 3)}. −1 Mut.`) },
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
      { n: 'Späher aussenden', d: () => 'Alle Regimenter +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Die Späher kennen jeden Pfad: +1 Initiative.') },
      { n: 'Überfall wagen', d: () => 'Halb und halb: Gegner −10 % LP – oder deine Leute verirren sich (alle −1 Mut).', ok: () => evFoe().length > 0, go: () => (pct(0.5) ? (evAll(evFoe(), 'hpP', -10), 'Der Überfall gelingt: Gegner −10 % LP.') : (evAll(evRegs(), 'ld', -1), 'Verirrt im Nebel: −1 Mut.')) }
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
      { n: 'Hoffen', d: () => 'Schwere Truppen −1 Rüstung in der nächsten Schlacht.', go: () => (evAll(evCls('heavy'), 'arm', -1), 'Rost in den Gelenken: −1 Rüstung.') }
    ]
  },
  aussicht: {
    n: 'Aussichtspunkt',
    when: 'any',
    need: X => X.has('hills') && evName(X, /Hochland|Grat|Pass|Hügel|Berg/),
    why: X => X.n,
    t: () => 'Vom Grat aus sieht man das Lager des Gegners wie auf einer Karte.',
    o: [
      { n: 'Aufstellung zeichnen', d: () => 'Alle Regimenter +1 Initiative in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'ini', 1), 'Jeder kennt seinen Weg: +1 Initiative.') },
      { n: 'Signalfeuer', d: () => 'Gegner −1 Mut (er fühlt sich beobachtet).', ok: () => evFoe().length > 0, go: () => (evAll(evFoe(), 'ld', -1), 'Die Feuer brennen die ganze Nacht: Gegner −1 Mut.') }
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
      { n: 'Plündern', d: () => 'Eine Waffe (Güte 2).', ok: () => !!evRel('w'), go: () => `Gefunden: ${evGiveRel(evRel('w'))}.` },
      { n: 'Besetzen', d: () => 'Alle Schützen +1 Angriff in der nächsten Schlacht (sie üben von oben).', go: () => (evAll(evRole('schuetzen'), 'atk', 1), 'Von oben trifft es sich besser: Schützen +1 Angriff.') }
    ]
  },
  gletscher: {
    n: 'Ewiges Eis',
    when: 'any',
    need: X => evName(X, /Gletscher|Schnee|Winter/),
    why: X => X.n,
    t: () => 'Im Eis eingeschlossen: ein Krieger aus alter Zeit, noch in voller Rüstung.',
    o: [
      { n: 'Freihacken', d: () => 'Eine Rüstung (Güte 3), aber alle −1 Initiative (lange Arbeit in der Kälte).', ok: () => !!evRel('r'), go: () => (evAll(evRegs(), 'ini', -1), `Aus dem Eis: ${evGiveRel(evRel('r'), 3)}. −1 Initiative.`) },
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
      { n: 'Wölfe jagen', d: () => '2 Leder, ein zufälliges Regiment −10 % LP.', ok: () => evRegs().length > 0, go: () => (evAdd(evPickU(evRegs()), 'hpP', -10), `Felle: ${evGain(2, 'l')}. Bisswunden: −10 % LP.`) }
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
      { n: 'Fisch kaufen', d: () => 'Alle Regimenter +5 % LP in der nächsten Schlacht.', go: () => (evAll(evRegs(), 'hpP', 5), 'Gebratener Fisch für alle: +5 % LP.') }
    ]
  },
  muehle: {
    n: 'Die alte Mühle',
    when: 'any',
    need: X => evName(X, /Mühle|Korn|Heckenland/),
    why: X => X.n,
    t: () => 'Der Müller klagt: Ein Mahlstein ist gesprungen, das Dorf hungert.',
    o: [
      { n: 'Helfen', d: () => 'Gib 2 Stein ab: alle Regimenter +1 Mut (das Dorf jubelt euch zu).', ok: () => evStone('t').length >= 2, go: () => (evPay('t', 2), evAll(evRegs(), 'ld', 1), 'Die Mühle dreht sich wieder: +1 Mut.') },
      { n: 'Mehl requirieren', d: () => 'Alle +10 % LP, aber das Dorf verflucht euch (alle −1 Mut).', go: () => (evAll(evRegs(), 'hpP', 10), evAll(evRegs(), 'ld', -1), 'Volle Bäuche, schlechtes Gewissen: +10 % LP, −1 Mut.') }
    ]
  },
  koloss: {
    n: 'Der steinerne Riese',
    when: 'any',
    need: X => evName(X, /Koloss|Riese/),
    why: X => X.n,
    t: () => 'Zu Füßen des steinernen Riesen liegen Opfergaben – manche frisch.',
    o: [
      { n: 'Gaben nehmen', d: () => '2 Rohstoffe der Güte 2, aber alle −1 Mut (das bringt Unglück).', go: () => (evAll(evRegs(), 'ld', -1), `Genommen: ${evGain(2, null, 2)}. −1 Mut.`) },
      { n: 'Gaben bringen', d: () => 'Gib 1 Rohstoff ab: alle +1 Rüstung in der nächsten Schlacht (der Riese wacht).', ok: () => evRawN() > 0, go: () => (evPayAny(1), evAll(evRegs(), 'arm', 1), 'Der Riese wacht über euch: +1 Rüstung.') }
    ]
  }
});
